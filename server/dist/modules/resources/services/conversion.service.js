"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ConversionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversionService = void 0;
const node_child_process_1 = require("node:child_process");
const node_crypto_1 = require("node:crypto");
const node_fs_1 = require("node:fs");
const promises_1 = require("node:fs/promises");
const node_os_1 = require("node:os");
const node_path_1 = require("node:path");
const node_util_1 = require("node:util");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const storage_service_interface_1 = require("../../storage/interfaces/storage-service.interface");
const resource_entity_1 = require("../entities/resource.entity");
const resource_enums_1 = require("../enums/resource.enums");
const execFileAsync = (0, node_util_1.promisify)(node_child_process_1.execFile);
let ConversionService = ConversionService_1 = class ConversionService {
    resourcesRepository;
    storageService;
    configService;
    logger = new common_1.Logger(ConversionService_1.name);
    targets = [];
    pollTimer = null;
    activeJobs = 0;
    constructor(resourcesRepository, storageService, configService) {
        this.resourcesRepository = resourcesRepository;
        this.storageService = storageService;
        this.configService = configService;
        this.registerTarget(this.createResourceAdapter());
    }
    createResourceAdapter() {
        return {
            name: 'resource',
            viewKeyPrefix: 'resources/view',
            recoverStuckJobs: async () => {
                const result = await this.resourcesRepository.update({ conversionStatus: resource_enums_1.ConversionStatus.PROCESSING }, { conversionStatus: resource_enums_1.ConversionStatus.PENDING });
                return result.affected ?? 0;
            },
            claimNextPending: async () => {
                const next = await this.resourcesRepository.findOne({
                    where: { conversionStatus: resource_enums_1.ConversionStatus.PENDING },
                    order: { createdAt: 'ASC' },
                });
                if (!next)
                    return null;
                const claimed = await this.resourcesRepository.update({ id: next.id, conversionStatus: resource_enums_1.ConversionStatus.PENDING }, { conversionStatus: resource_enums_1.ConversionStatus.PROCESSING });
                if ((claimed.affected ?? 0) === 0)
                    return null;
                return next;
            },
            markReady: async (id, viewStorageKey, viewSizeBytes) => {
                await this.resourcesRepository.update({ id }, {
                    viewStorageKey,
                    viewMimeType: 'application/pdf',
                    viewSizeBytes: String(viewSizeBytes),
                    conversionStatus: resource_enums_1.ConversionStatus.READY,
                    conversionError: null,
                });
            },
            markFailedOrRetry: async (id, nextAttempts, nextStatus, error) => {
                await this.resourcesRepository.update({ id }, {
                    conversionAttempts: nextAttempts,
                    conversionStatus: nextStatus,
                    conversionError: error,
                });
            },
        };
    }
    registerTarget(adapter) {
        this.targets.push(adapter);
    }
    async onModuleInit() {
        await this.recoverStuckJobs();
        const nodeEnv = this.configService.get('app.nodeEnv');
        if (nodeEnv !== 'test') {
            const intervalMs = this.configService.get('resources.conversionPollIntervalMs') ??
                5000;
            this.pollTimer = setInterval(() => {
                void this.processPendingBatch();
            }, intervalMs);
        }
    }
    onModuleDestroy() {
        if (this.pollTimer) {
            clearInterval(this.pollTimer);
            this.pollTimer = null;
        }
    }
    async recoverStuckJobs() {
        let totalRecovered = 0;
        for (const target of this.targets) {
            totalRecovered += await target.recoverStuckJobs();
        }
        if (totalRecovered > 0) {
            this.logger.warn(`Recovered ${totalRecovered} conversion job(s) left in PROCESSING state`);
        }
        return totalRecovered;
    }
    async processPendingBatch() {
        const concurrency = this.configService.get('resources.conversionConcurrency') ?? 1;
        while (this.activeJobs < concurrency) {
            let claimedTarget = null;
            let claimedJob = null;
            for (const target of this.targets) {
                const job = await target.claimNextPending();
                if (job) {
                    claimedTarget = target;
                    claimedJob = job;
                    break;
                }
            }
            if (!claimedTarget || !claimedJob) {
                break;
            }
            this.activeJobs += 1;
            try {
                if (claimedTarget.name === 'resource') {
                    await this.convertResource(claimedJob);
                }
                else {
                    await this.convertTarget(claimedTarget, claimedJob);
                }
            }
            finally {
                this.activeJobs -= 1;
            }
        }
    }
    async convertResource(resource) {
        await this.convertTarget(this.targets[0], resource);
    }
    async convertTarget(target, job) {
        const maxRetries = this.configService.get('resources.conversionMaxRetries') ?? 3;
        const timeoutMs = this.configService.get('resources.conversionTimeoutMs') ?? 120000;
        const sofficePath = this.configService.get('resources.sofficePath') ?? 'soffice';
        let workDir = null;
        try {
            workDir = await (0, promises_1.mkdtemp)((0, node_path_1.join)((0, node_os_1.tmpdir)(), 'srms-conv-'));
            const profileDir = (0, node_path_1.join)(workDir, 'lo-profile');
            const inputPath = (0, node_path_1.join)(workDir, `input-${(0, node_crypto_1.randomUUID)()}`);
            await this.storageService.downloadToFile(job.originalStorageKey, inputPath);
            await execFileAsync(sofficePath, [
                '--headless',
                '--norestore',
                '--convert-to',
                'pdf',
                '--outdir',
                workDir,
                `-env:UserInstallation=file://${profileDir}`,
                inputPath,
            ], { timeout: timeoutMs });
            const files = await (0, promises_1.readdir)(workDir);
            const pdfName = files.find((f) => f.toLowerCase().endsWith('.pdf'));
            if (!pdfName) {
                throw new Error('LibreOffice completed without producing a PDF file');
            }
            const pdfPath = (0, node_path_1.join)(workDir, pdfName);
            const pdfStats = await (0, promises_1.stat)(pdfPath);
            const viewStorageKey = `${target.viewKeyPrefix}/${(0, node_crypto_1.randomUUID)()}.pdf`;
            await this.storageService.uploadFromStream({
                key: viewStorageKey,
                stream: (0, node_fs_1.createReadStream)(pdfPath),
                contentType: 'application/pdf',
                contentLength: pdfStats.size,
            });
            await target.markReady(job.id, viewStorageKey, pdfStats.size);
        }
        catch (error) {
            const nextAttempts = job.conversionAttempts + 1;
            const errMsg = error instanceof Error ? error.message : 'Unknown conversion error';
            const nextStatus = nextAttempts >= maxRetries
                ? resource_enums_1.ConversionStatus.FAILED
                : resource_enums_1.ConversionStatus.PENDING;
            await target.markFailedOrRetry(job.id, nextAttempts, nextStatus, errMsg.slice(0, 1000));
            this.logger.error(`Conversion failed for ${target.name} ${job.id} (attempt ${nextAttempts}/${maxRetries}): ${errMsg}`);
        }
        finally {
            if (workDir) {
                await (0, promises_1.rm)(workDir, { recursive: true, force: true }).catch(() => undefined);
            }
        }
    }
};
exports.ConversionService = ConversionService;
exports.ConversionService = ConversionService = ConversionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(resource_entity_1.Resource)),
    __param(1, (0, common_1.Inject)(storage_service_interface_1.STORAGE_SERVICE)),
    __metadata("design:paramtypes", [typeorm_2.Repository, Object, config_1.ConfigService])
], ConversionService);
//# sourceMappingURL=conversion.service.js.map