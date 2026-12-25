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
var ResourcesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourcesService = void 0;
const node_crypto_1 = require("node:crypto");
const node_fs_1 = require("node:fs");
const promises_1 = require("node:fs/promises");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const academic_scope_service_1 = require("../../academic/services/academic-scope.service");
const storage_service_interface_1 = require("../../storage/interfaces/storage-service.interface");
const category_entity_1 = require("../entities/category.entity");
const resource_access_entity_1 = require("../entities/resource-access.entity");
const resource_entity_1 = require("../entities/resource.entity");
const resource_enums_1 = require("../enums/resource.enums");
const resource_access_policy_1 = require("../policies/resource-access.policy");
const file_validation_service_1 = require("./file-validation.service");
let ResourcesService = ResourcesService_1 = class ResourcesService {
    resourcesRepository;
    categoriesRepository;
    resourceAccessRepository;
    scopeService;
    fileValidation;
    storageService;
    accessPolicy;
    logger = new common_1.Logger(ResourcesService_1.name);
    constructor(resourcesRepository, categoriesRepository, resourceAccessRepository, scopeService, fileValidation, storageService, accessPolicy) {
        this.resourcesRepository = resourcesRepository;
        this.categoriesRepository = categoriesRepository;
        this.resourceAccessRepository = resourceAccessRepository;
        this.scopeService = scopeService;
        this.fileValidation = fileValidation;
        this.storageService = storageService;
        this.accessPolicy = accessPolicy;
    }
    toAdminResponse(resource) {
        return {
            id: resource.id,
            title: resource.title,
            description: resource.description,
            facultyId: resource.facultyId,
            departmentId: resource.departmentId,
            categoryId: resource.categoryId,
            semester: resource.semester,
            fileKind: resource.fileKind,
            originalName: resource.originalName,
            originalMimeType: resource.originalMimeType,
            originalSizeBytes: Number(resource.originalSizeBytes),
            viewMimeType: resource.viewMimeType,
            viewSizeBytes: resource.viewSizeBytes
                ? Number(resource.viewSizeBytes)
                : null,
            conversionStatus: resource.conversionStatus,
            conversionError: resource.conversionError,
            uploaderId: resource.uploaderId,
            status: resource.status,
            publishedAt: resource.publishedAt,
            createdAt: resource.createdAt,
            updatedAt: resource.updatedAt,
        };
    }
    toStudentResponse(resource) {
        return {
            id: resource.id,
            title: resource.title,
            description: resource.description,
            departmentId: resource.departmentId,
            categoryId: resource.categoryId,
            semester: resource.semester,
            fileKind: resource.fileKind,
            viewMimeType: resource.viewMimeType,
            viewSizeBytes: resource.viewSizeBytes
                ? Number(resource.viewSizeBytes)
                : null,
            publishedAt: resource.publishedAt,
            createdAt: resource.createdAt,
        };
    }
    async create(user, dto, file) {
        try {
            const department = await this.scopeService.resolveDepartmentForCourseMutation(user, dto.departmentId);
            const category = await this.categoriesRepository.findOne({
                where: { id: dto.categoryId, isActive: true },
            });
            if (!category) {
                throw new common_1.BadRequestException('Active category not found');
            }
            const validated = await this.fileValidation.validateTempFile(file);
            const conversionStatus = validated.spec.requiresConversion
                ? resource_enums_1.ConversionStatus.PENDING
                : resource_enums_1.ConversionStatus.NOT_REQUIRED;
            const requestedStatus = dto.status ?? resource_enums_1.ResourceStatus.DRAFT;
            if (requestedStatus === resource_enums_1.ResourceStatus.PUBLISHED &&
                conversionStatus !== resource_enums_1.ConversionStatus.NOT_REQUIRED) {
                throw new common_1.BadRequestException('Resource cannot be published while file conversion is pending');
            }
            const originalStorageKey = `resources/original/${(0, node_crypto_1.randomUUID)()}${validated.extension}`;
            await this.storageService.uploadFromStream({
                key: originalStorageKey,
                stream: (0, node_fs_1.createReadStream)(file.path),
                contentType: validated.mimeType,
                contentLength: validated.sizeBytes,
            });
            const resource = this.resourcesRepository.create({
                title: dto.title.trim(),
                description: dto.description?.trim() ?? null,
                facultyId: department.facultyId,
                departmentId: department.id,
                categoryId: category.id,
                semester: dto.semester ?? null,
                fileKind: validated.spec.fileKind,
                originalStorageKey,
                originalName: validated.sanitizedOriginalName,
                originalMimeType: validated.mimeType,
                originalSizeBytes: String(validated.sizeBytes),
                viewStorageKey: validated.spec.requiresConversion
                    ? null
                    : originalStorageKey,
                viewMimeType: validated.spec.requiresConversion
                    ? null
                    : validated.mimeType,
                viewSizeBytes: validated.spec.requiresConversion
                    ? null
                    : String(validated.sizeBytes),
                conversionStatus,
                conversionError: null,
                conversionAttempts: 0,
                uploaderId: user.id,
                status: requestedStatus,
                publishedAt: requestedStatus === resource_enums_1.ResourceStatus.PUBLISHED ? new Date() : null,
            });
            const saved = await this.resourcesRepository.save(resource);
            return this.toAdminResponse(saved);
        }
        finally {
            if (file?.path) {
                await (0, promises_1.rm)(file.path, { force: true }).catch(() => undefined);
            }
        }
    }
    async findAllAdmin(user, query) {
        const scope = await this.scopeService.resolveCourseListScope(user, query.departmentId);
        const qb = this.resourcesRepository
            .createQueryBuilder('res')
            .where('res.deletedAt IS NULL');
        if (scope.facultyId) {
            qb.andWhere('res.facultyId = :facultyId', { facultyId: scope.facultyId });
        }
        if (scope.departmentId) {
            qb.andWhere('res.departmentId = :departmentId', {
                departmentId: scope.departmentId,
            });
        }
        if (query.categoryId) {
            qb.andWhere('res.categoryId = :categoryId', {
                categoryId: query.categoryId,
            });
        }
        if (query.status) {
            qb.andWhere('res.status = :status', { status: query.status });
        }
        if (query.semester !== undefined) {
            qb.andWhere('res.semester = :semester', { semester: query.semester });
        }
        if (query.conversionStatus) {
            qb.andWhere('res.conversionStatus = :conversionStatus', {
                conversionStatus: query.conversionStatus,
            });
        }
        const term = query.search?.trim();
        if (term) {
            qb.andWhere('res.title ILIKE :term', { term: `%${term}%` });
        }
        qb.orderBy('res.createdAt', 'DESC').skip(query.skip).take(query.limit);
        const [items, total] = await qb.getManyAndCount();
        return (0, pagination_helper_1.createPaginatedResponse)(items.map((item) => this.toAdminResponse(item)), total, query);
    }
    async findOneAdmin(user, id) {
        const resource = await this.findAdminResourceOrFail(user, id);
        return this.toAdminResponse(resource);
    }
    async update(user, id, dto) {
        const resource = await this.findAdminResourceOrFail(user, id);
        if (dto.categoryId !== undefined &&
            dto.categoryId !== resource.categoryId) {
            const category = await this.categoriesRepository.findOne({
                where: { id: dto.categoryId, isActive: true },
            });
            if (!category) {
                throw new common_1.BadRequestException('Active category not found');
            }
            resource.categoryId = category.id;
        }
        if (dto.title !== undefined) {
            resource.title = dto.title.trim();
        }
        if (dto.description !== undefined) {
            resource.description =
                dto.description === null ? null : dto.description.trim();
        }
        if (dto.semester !== undefined) {
            resource.semester = dto.semester;
        }
        if (dto.status !== undefined) {
            if (dto.status === resource_enums_1.ResourceStatus.PUBLISHED &&
                resource.conversionStatus !== resource_enums_1.ConversionStatus.READY &&
                resource.conversionStatus !== resource_enums_1.ConversionStatus.NOT_REQUIRED) {
                throw new common_1.BadRequestException('Resource cannot be published until conversion is READY');
            }
            resource.status = dto.status;
            if (dto.status === resource_enums_1.ResourceStatus.PUBLISHED && !resource.publishedAt) {
                resource.publishedAt = new Date();
            }
            else if (dto.status === resource_enums_1.ResourceStatus.DRAFT) {
                resource.publishedAt = null;
            }
        }
        const updated = await this.resourcesRepository.save(resource);
        return this.toAdminResponse(updated);
    }
    async replaceFile(user, id, file) {
        try {
            const resource = await this.findAdminResourceOrFail(user, id);
            const validated = await this.fileValidation.validateTempFile(file);
            const oldOriginalKey = resource.originalStorageKey;
            const oldViewKey = resource.viewStorageKey;
            const newOriginalKey = `resources/original/${(0, node_crypto_1.randomUUID)()}${validated.extension}`;
            await this.storageService.uploadFromStream({
                key: newOriginalKey,
                stream: (0, node_fs_1.createReadStream)(file.path),
                contentType: validated.mimeType,
                contentLength: validated.sizeBytes,
            });
            resource.fileKind = validated.spec.fileKind;
            resource.originalStorageKey = newOriginalKey;
            resource.originalName = validated.sanitizedOriginalName;
            resource.originalMimeType = validated.mimeType;
            resource.originalSizeBytes = String(validated.sizeBytes);
            resource.conversionAttempts = 0;
            resource.conversionError = null;
            if (validated.spec.requiresConversion) {
                resource.conversionStatus = resource_enums_1.ConversionStatus.PENDING;
                resource.viewStorageKey = null;
                resource.viewMimeType = null;
                resource.viewSizeBytes = null;
                resource.status = resource_enums_1.ResourceStatus.DRAFT;
                resource.publishedAt = null;
            }
            else {
                resource.conversionStatus = resource_enums_1.ConversionStatus.NOT_REQUIRED;
                resource.viewStorageKey = newOriginalKey;
                resource.viewMimeType = validated.mimeType;
                resource.viewSizeBytes = String(validated.sizeBytes);
            }
            const saved = await this.resourcesRepository.save(resource);
            await this.deleteStorageObjects([oldOriginalKey, oldViewKey]);
            return this.toAdminResponse(saved);
        }
        finally {
            if (file?.path) {
                await (0, promises_1.rm)(file.path, { force: true }).catch(() => undefined);
            }
        }
    }
    async retryConversion(user, id) {
        const resource = await this.findAdminResourceOrFail(user, id);
        if (resource.conversionStatus !== resource_enums_1.ConversionStatus.FAILED) {
            throw new common_1.BadRequestException('Only resources with FAILED conversion can be retried');
        }
        resource.conversionStatus = resource_enums_1.ConversionStatus.PENDING;
        resource.conversionAttempts = 0;
        resource.conversionError = null;
        const saved = await this.resourcesRepository.save(resource);
        return this.toAdminResponse(saved);
    }
    async getAdminPreviewUrl(user, id) {
        const resource = await this.findAdminResourceOrFail(user, id);
        if (!resource.viewStorageKey ||
            !resource.viewMimeType ||
            (resource.conversionStatus !== resource_enums_1.ConversionStatus.READY &&
                resource.conversionStatus !== resource_enums_1.ConversionStatus.NOT_REQUIRED)) {
            throw new common_1.BadRequestException('Resource view rendition is not ready yet');
        }
        const signed = await this.storageService.createSignedGetUrl({
            key: resource.viewStorageKey,
            contentType: resource.viewMimeType,
            contentDisposition: 'inline',
        });
        return {
            url: signed.url,
            expiresAt: signed.expiresAt,
            kind: resource.fileKind,
            mimeType: resource.viewMimeType,
        };
    }
    async remove(user, id) {
        const resource = await this.findAdminResourceOrFail(user, id);
        const keysToDelete = [resource.originalStorageKey, resource.viewStorageKey];
        await this.resourcesRepository.softRemove(resource);
        await this.deleteStorageObjects(keysToDelete);
        return { message: 'Resource deleted successfully' };
    }
    async findAllStudent(student, query) {
        if (!student.departmentId) {
            throw new common_1.NotFoundException('Student department not found');
        }
        const qb = this.resourcesRepository
            .createQueryBuilder('res')
            .where('res.deletedAt IS NULL')
            .andWhere('res.departmentId = :departmentId', {
            departmentId: student.departmentId,
        })
            .andWhere('res.status = :status', { status: resource_enums_1.ResourceStatus.PUBLISHED });
        if (query.categoryId) {
            qb.andWhere('res.categoryId = :categoryId', {
                categoryId: query.categoryId,
            });
        }
        if (query.semester !== undefined) {
            qb.andWhere('res.semester = :semester', { semester: query.semester });
        }
        const term = query.search?.trim();
        if (term) {
            qb.andWhere('res.title ILIKE :term', { term: `%${term}%` });
        }
        qb.orderBy('res.publishedAt', 'DESC').skip(query.skip).take(query.limit);
        const [items, total] = await qb.getManyAndCount();
        return (0, pagination_helper_1.createPaginatedResponse)(items.map((item) => this.toStudentResponse(item)), total, query);
    }
    async findOneStudent(student, id) {
        const resource = await this.resourcesRepository.findOne({ where: { id } });
        if (!resource ||
            resource.deletedAt !== null ||
            resource.status !== resource_enums_1.ResourceStatus.PUBLISHED ||
            resource.departmentId !== student.departmentId) {
            throw new common_1.NotFoundException('Resource not found');
        }
        return this.toStudentResponse(resource);
    }
    async accessStudentResource(student, id) {
        const resource = await this.resourcesRepository.findOne({ where: { id } });
        if (!resource) {
            throw new common_1.NotFoundException('Resource not found');
        }
        if (!resource.viewStorageKey || !resource.viewMimeType) {
            throw new common_1.BadRequestException('Resource view rendition is unavailable');
        }
        await this.accessPolicy.assertCanAccess(student, resource);
        const signed = await this.storageService.createSignedGetUrl({
            key: resource.viewStorageKey,
            contentType: resource.viewMimeType,
            contentDisposition: 'inline',
        });
        return {
            url: signed.url,
            expiresAt: signed.expiresAt,
            kind: resource.fileKind,
            mimeType: resource.viewMimeType,
        };
    }
    async findAdminResourceOrFail(user, id) {
        const resource = await this.resourcesRepository.findOne({ where: { id } });
        if (!resource || resource.deletedAt !== null) {
            throw new common_1.NotFoundException('Resource not found');
        }
        if (user.role === roles_enum_1.Role.ADMIN && resource.facultyId !== user.facultyId) {
            throw new common_1.NotFoundException('Resource not found');
        }
        return resource;
    }
    async deleteStorageObjects(keys) {
        const uniqueKeys = [
            ...new Set(keys.filter((k) => Boolean(k))),
        ];
        await Promise.all(uniqueKeys.map((key) => this.storageService.delete(key).catch((err) => {
            this.logger.warn(`Failed to delete storage key ${key}: ${err instanceof Error ? err.message : String(err)}`);
        })));
    }
};
exports.ResourcesService = ResourcesService;
exports.ResourcesService = ResourcesService = ResourcesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(resource_entity_1.Resource)),
    __param(1, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(2, (0, typeorm_1.InjectRepository)(resource_access_entity_1.ResourceAccess)),
    __param(5, (0, common_1.Inject)(storage_service_interface_1.STORAGE_SERVICE)),
    __param(6, (0, common_1.Inject)(resource_access_policy_1.RESOURCE_ACCESS_POLICY)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        academic_scope_service_1.AcademicScopeService,
        file_validation_service_1.FileValidationService, Object, Object])
], ResourcesService);
//# sourceMappingURL=resources.service.js.map