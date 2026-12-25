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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReceiptProcessorService = void 0;
const node_crypto_1 = require("node:crypto");
const node_fs_1 = require("node:fs");
const promises_1 = require("node:fs/promises");
const node_stream_1 = require("node:stream");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const sharp_1 = __importDefault(require("sharp"));
const resource_enums_1 = require("../../resources/enums/resource.enums");
const file_validation_service_1 = require("../../resources/services/file-validation.service");
const storage_service_interface_1 = require("../../storage/interfaces/storage-service.interface");
let ReceiptProcessorService = class ReceiptProcessorService {
    configService;
    fileValidation;
    storageService;
    receiptMaxBytes;
    constructor(configService, fileValidation, storageService) {
        this.configService = configService;
        this.fileValidation = fileValidation;
        this.storageService = storageService;
        this.receiptMaxBytes = this.configService.getOrThrow('payments.receiptMaxBytes');
    }
    async processAndStore(file) {
        try {
            const info = await (0, promises_1.stat)(file.path);
            if (info.size <= 0) {
                throw new common_1.BadRequestException('Receipt file cannot be empty');
            }
            if (info.size > this.receiptMaxBytes) {
                const maxMb = Math.round(this.receiptMaxBytes / (1024 * 1024));
                throw new common_1.PayloadTooLargeException(`Receipt image exceeds maximum allowed size of ${maxMb} MB`);
            }
            const spec = await this.fileValidation.validateTempFile(file, [
                resource_enums_1.FileKind.IMAGE,
            ]);
            const sha256 = await this.computeSha256(file.path);
            const pipeline = (0, sharp_1.default)(file.path).rotate().resize({
                width: 2000,
                height: 2000,
                fit: 'inside',
                withoutEnlargement: true,
            });
            let outputBuffer;
            let outputMime;
            let outputExt;
            if (spec.extension === '.png') {
                outputBuffer = await pipeline.png().toBuffer();
                outputMime = 'image/png';
                outputExt = 'png';
            }
            else if (spec.extension === '.webp') {
                outputBuffer = await pipeline.webp({ quality: 88 }).toBuffer();
                outputMime = 'image/webp';
                outputExt = 'webp';
            }
            else {
                outputBuffer = await pipeline.jpeg({ quality: 88 }).toBuffer();
                outputMime = 'image/jpeg';
                outputExt = 'jpg';
            }
            const storageKey = `payments/receipts/${(0, node_crypto_1.randomUUID)()}.${outputExt}`;
            await this.storageService.uploadFromStream({
                key: storageKey,
                stream: node_stream_1.Readable.from(outputBuffer),
                contentType: outputMime,
                contentLength: outputBuffer.length,
            });
            return {
                storageKey,
                mimeType: outputMime,
                sizeBytes: outputBuffer.length,
                sha256,
            };
        }
        finally {
            await (0, promises_1.rm)(file.path, { force: true }).catch(() => undefined);
        }
    }
    async computeSha256(filePath) {
        return new Promise((resolve, reject) => {
            const hash = (0, node_crypto_1.createHash)('sha256');
            const stream = (0, node_fs_1.createReadStream)(filePath);
            stream.on('data', (chunk) => hash.update(chunk));
            stream.on('end', () => resolve(hash.digest('hex')));
            stream.on('error', reject);
        });
    }
};
exports.ReceiptProcessorService = ReceiptProcessorService;
exports.ReceiptProcessorService = ReceiptProcessorService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, common_1.Inject)(storage_service_interface_1.STORAGE_SERVICE)),
    __metadata("design:paramtypes", [config_1.ConfigService,
        file_validation_service_1.FileValidationService, Object])
], ReceiptProcessorService);
//# sourceMappingURL=receipt-processor.service.js.map