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
var ExaminationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExaminationsService = void 0;
const node_crypto_1 = require("node:crypto");
const node_fs_1 = require("node:fs");
const promises_1 = require("node:fs/promises");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const course_entity_1 = require("../../academic/entities/course.entity");
const academic_scope_service_1 = require("../../academic/services/academic-scope.service");
const resource_enums_1 = require("../../resources/enums/resource.enums");
const conversion_service_1 = require("../../resources/services/conversion.service");
const file_validation_service_1 = require("../../resources/services/file-validation.service");
const storage_service_interface_1 = require("../../storage/interfaces/storage-service.interface");
const examination_access_entity_1 = require("../entities/examination-access.entity");
const examination_entity_1 = require("../entities/examination.entity");
const examination_access_policy_1 = require("../policies/examination-access.policy");
const ALLOWED_EXAM_FILE_KINDS = [resource_enums_1.FileKind.DOCUMENT, resource_enums_1.FileKind.IMAGE];
let ExaminationsService = ExaminationsService_1 = class ExaminationsService {
    examinationsRepository;
    accessRepository;
    coursesRepository;
    scopeService;
    fileValidation;
    conversionService;
    storageService;
    accessPolicy;
    logger = new common_1.Logger(ExaminationsService_1.name);
    constructor(examinationsRepository, accessRepository, coursesRepository, scopeService, fileValidation, conversionService, storageService, accessPolicy) {
        this.examinationsRepository = examinationsRepository;
        this.accessRepository = accessRepository;
        this.coursesRepository = coursesRepository;
        this.scopeService = scopeService;
        this.fileValidation = fileValidation;
        this.conversionService = conversionService;
        this.storageService = storageService;
        this.accessPolicy = accessPolicy;
    }
    onModuleInit() {
        this.conversionService.registerTarget({
            name: 'examination',
            viewKeyPrefix: 'examinations/view',
            recoverStuckJobs: async () => {
                const res = await this.examinationsRepository.update({ conversionStatus: resource_enums_1.ConversionStatus.PROCESSING }, { conversionStatus: resource_enums_1.ConversionStatus.PENDING });
                return res.affected ?? 0;
            },
            claimNextPending: async () => {
                const next = await this.examinationsRepository.findOne({
                    where: { conversionStatus: resource_enums_1.ConversionStatus.PENDING },
                    order: { createdAt: 'ASC' },
                });
                if (!next)
                    return null;
                const claimed = await this.examinationsRepository.update({ id: next.id, conversionStatus: resource_enums_1.ConversionStatus.PENDING }, { conversionStatus: resource_enums_1.ConversionStatus.PROCESSING });
                if ((claimed.affected ?? 0) === 0)
                    return null;
                return next;
            },
            markReady: async (id, viewStorageKey, viewSizeBytes) => {
                await this.examinationsRepository.update({ id }, {
                    viewStorageKey,
                    viewMimeType: 'application/pdf',
                    viewSizeBytes: String(viewSizeBytes),
                    conversionStatus: resource_enums_1.ConversionStatus.READY,
                    conversionError: null,
                });
            },
            markFailedOrRetry: async (id, nextAttempts, nextStatus, error) => {
                await this.examinationsRepository.update({ id }, {
                    conversionAttempts: nextAttempts,
                    conversionStatus: nextStatus,
                    conversionError: error,
                });
            },
        });
    }
    toAdminResponse(exam) {
        return {
            id: exam.id,
            title: exam.title,
            facultyId: exam.facultyId,
            departmentId: exam.departmentId,
            courseId: exam.courseId,
            courseName: exam.course?.name,
            courseCode: exam.course?.code,
            year: exam.year,
            semester: exam.semester,
            type: exam.type,
            fileKind: exam.fileKind,
            originalName: exam.originalName,
            originalMimeType: exam.originalMimeType,
            originalSizeBytes: Number(exam.originalSizeBytes),
            viewMimeType: exam.viewMimeType,
            viewSizeBytes: exam.viewSizeBytes ? Number(exam.viewSizeBytes) : null,
            conversionStatus: exam.conversionStatus,
            conversionError: exam.conversionError,
            uploaderId: exam.uploaderId,
            createdAt: exam.createdAt,
            updatedAt: exam.updatedAt,
        };
    }
    toStudentResponse(exam) {
        return {
            id: exam.id,
            title: exam.title,
            departmentId: exam.departmentId,
            courseId: exam.courseId,
            courseName: exam.course?.name,
            courseCode: exam.course?.code,
            year: exam.year,
            semester: exam.semester,
            type: exam.type,
            fileKind: exam.fileKind,
            viewMimeType: exam.viewMimeType,
            viewSizeBytes: exam.viewSizeBytes ? Number(exam.viewSizeBytes) : null,
            createdAt: exam.createdAt,
        };
    }
    async create(user, dto, file) {
        try {
            const department = await this.scopeService.resolveDepartmentForCourseMutation(user, dto.departmentId);
            const course = await this.coursesRepository.findOne({
                where: { id: dto.courseId },
            });
            if (!course || course.departmentId !== department.id) {
                throw new common_1.BadRequestException('Selected course does not belong to the selected department');
            }
            const validated = await this.fileValidation.validateTempFile(file, ALLOWED_EXAM_FILE_KINDS);
            const conversionStatus = validated.spec.requiresConversion
                ? resource_enums_1.ConversionStatus.PENDING
                : resource_enums_1.ConversionStatus.NOT_REQUIRED;
            const originalStorageKey = `examinations/original/${(0, node_crypto_1.randomUUID)()}${validated.extension}`;
            await this.storageService.uploadFromStream({
                key: originalStorageKey,
                stream: (0, node_fs_1.createReadStream)(file.path),
                contentType: validated.mimeType,
                contentLength: validated.sizeBytes,
            });
            const exam = this.examinationsRepository.create({
                title: dto.title.trim(),
                facultyId: department.facultyId,
                departmentId: department.id,
                courseId: course.id,
                year: dto.year,
                semester: dto.semester ?? null,
                type: dto.type,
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
            });
            const saved = await this.examinationsRepository.save(exam);
            saved.course = course;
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
        const qb = this.examinationsRepository
            .createQueryBuilder('exam')
            .innerJoinAndSelect('exam.course', 'course')
            .where('exam.deletedAt IS NULL');
        if (scope.facultyId) {
            qb.andWhere('exam.facultyId = :facultyId', {
                facultyId: scope.facultyId,
            });
        }
        if (scope.departmentId) {
            qb.andWhere('exam.departmentId = :departmentId', {
                departmentId: scope.departmentId,
            });
        }
        if (query.courseId) {
            qb.andWhere('exam.courseId = :courseId', { courseId: query.courseId });
        }
        if (query.year !== undefined) {
            qb.andWhere('exam.year = :year', { year: query.year });
        }
        if (query.type) {
            qb.andWhere('exam.type = :type', { type: query.type });
        }
        if (query.semester !== undefined) {
            qb.andWhere('exam.semester = :semester', { semester: query.semester });
        }
        if (query.conversionStatus) {
            qb.andWhere('exam.conversionStatus = :conversionStatus', {
                conversionStatus: query.conversionStatus,
            });
        }
        const term = query.search?.trim();
        if (term) {
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('exam.title ILIKE :term', { term: `%${term}%` })
                    .orWhere('course.name ILIKE :term', { term: `%${term}%` })
                    .orWhere('course.code ILIKE :term', { term: `%${term}%` });
            }));
        }
        qb.orderBy('exam.year', 'DESC')
            .addOrderBy('exam.createdAt', 'DESC')
            .skip(query.skip)
            .take(query.limit);
        const [items, total] = await qb.getManyAndCount();
        return (0, pagination_helper_1.createPaginatedResponse)(items.map((item) => this.toAdminResponse(item)), total, query);
    }
    async findOneAdmin(user, id) {
        const exam = await this.findAdminExamOrFail(user, id);
        return this.toAdminResponse(exam);
    }
    async update(user, id, dto) {
        const exam = await this.findAdminExamOrFail(user, id);
        if (dto.courseId !== undefined && dto.courseId !== exam.courseId) {
            const course = await this.coursesRepository.findOne({
                where: { id: dto.courseId },
            });
            if (!course || course.departmentId !== exam.departmentId) {
                throw new common_1.BadRequestException('Course must belong to the same department as the examination');
            }
            exam.courseId = course.id;
            exam.course = course;
        }
        if (dto.title !== undefined) {
            exam.title = dto.title.trim();
        }
        if (dto.year !== undefined) {
            exam.year = dto.year;
        }
        if (dto.type !== undefined) {
            exam.type = dto.type;
        }
        if (dto.semester !== undefined) {
            exam.semester = dto.semester;
        }
        const saved = await this.examinationsRepository.save(exam);
        return this.toAdminResponse(saved);
    }
    async replaceFile(user, id, file) {
        try {
            const exam = await this.findAdminExamOrFail(user, id);
            const validated = await this.fileValidation.validateTempFile(file, ALLOWED_EXAM_FILE_KINDS);
            const oldOriginalKey = exam.originalStorageKey;
            const oldViewKey = exam.viewStorageKey;
            const newOriginalKey = `examinations/original/${(0, node_crypto_1.randomUUID)()}${validated.extension}`;
            await this.storageService.uploadFromStream({
                key: newOriginalKey,
                stream: (0, node_fs_1.createReadStream)(file.path),
                contentType: validated.mimeType,
                contentLength: validated.sizeBytes,
            });
            exam.fileKind = validated.spec.fileKind;
            exam.originalStorageKey = newOriginalKey;
            exam.originalName = validated.sanitizedOriginalName;
            exam.originalMimeType = validated.mimeType;
            exam.originalSizeBytes = String(validated.sizeBytes);
            exam.conversionAttempts = 0;
            exam.conversionError = null;
            if (validated.spec.requiresConversion) {
                exam.conversionStatus = resource_enums_1.ConversionStatus.PENDING;
                exam.viewStorageKey = null;
                exam.viewMimeType = null;
                exam.viewSizeBytes = null;
            }
            else {
                exam.conversionStatus = resource_enums_1.ConversionStatus.NOT_REQUIRED;
                exam.viewStorageKey = newOriginalKey;
                exam.viewMimeType = validated.mimeType;
                exam.viewSizeBytes = String(validated.sizeBytes);
            }
            const saved = await this.examinationsRepository.save(exam);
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
        const exam = await this.findAdminExamOrFail(user, id);
        if (exam.conversionStatus !== resource_enums_1.ConversionStatus.FAILED) {
            throw new common_1.BadRequestException('Only examinations with FAILED conversion can be retried');
        }
        exam.conversionStatus = resource_enums_1.ConversionStatus.PENDING;
        exam.conversionAttempts = 0;
        exam.conversionError = null;
        const saved = await this.examinationsRepository.save(exam);
        return this.toAdminResponse(saved);
    }
    async getAdminPreviewUrl(user, id) {
        const exam = await this.findAdminExamOrFail(user, id);
        if (!exam.viewStorageKey ||
            !exam.viewMimeType ||
            (exam.conversionStatus !== resource_enums_1.ConversionStatus.READY &&
                exam.conversionStatus !== resource_enums_1.ConversionStatus.NOT_REQUIRED)) {
            throw new common_1.BadRequestException('Examination view rendition is not ready yet');
        }
        const signed = await this.storageService.createSignedGetUrl({
            key: exam.viewStorageKey,
            contentType: exam.viewMimeType,
            contentDisposition: 'inline',
        });
        return {
            url: signed.url,
            expiresAt: signed.expiresAt,
            kind: exam.fileKind,
            mimeType: exam.viewMimeType,
        };
    }
    async remove(user, id) {
        const exam = await this.findAdminExamOrFail(user, id);
        const keysToDelete = [exam.originalStorageKey, exam.viewStorageKey];
        await this.examinationsRepository.softRemove(exam);
        await this.deleteStorageObjects(keysToDelete);
        return { message: 'Examination deleted successfully' };
    }
    async listStudentYears(student) {
        if (!student.departmentId) {
            return [];
        }
        const rows = await this.examinationsRepository
            .createQueryBuilder('exam')
            .select('exam.year', 'year')
            .addSelect('COUNT(*)::int', 'count')
            .where('exam.deletedAt IS NULL')
            .andWhere('exam.departmentId = :departmentId', {
            departmentId: student.departmentId,
        })
            .andWhere('exam.conversionStatus IN (:...readyStatuses)', {
            readyStatuses: [resource_enums_1.ConversionStatus.READY, resource_enums_1.ConversionStatus.NOT_REQUIRED],
        })
            .groupBy('exam.year')
            .orderBy('exam.year', 'DESC')
            .getRawMany();
        return rows.map((r) => ({
            year: Number(r.year),
            count: Number(r.count),
        }));
    }
    async listStudentYearCourses(student, year) {
        if (!student.departmentId) {
            return [];
        }
        const rows = await this.examinationsRepository
            .createQueryBuilder('exam')
            .innerJoin('exam.course', 'course')
            .select('course.id', 'courseId')
            .addSelect('course.name', 'courseName')
            .addSelect('course.code', 'courseCode')
            .addSelect('COUNT(*)::int', 'count')
            .where('exam.deletedAt IS NULL')
            .andWhere('exam.departmentId = :departmentId', {
            departmentId: student.departmentId,
        })
            .andWhere('exam.year = :year', { year })
            .andWhere('exam.conversionStatus IN (:...readyStatuses)', {
            readyStatuses: [resource_enums_1.ConversionStatus.READY, resource_enums_1.ConversionStatus.NOT_REQUIRED],
        })
            .groupBy('course.id')
            .addGroupBy('course.name')
            .addGroupBy('course.code')
            .orderBy('course.name', 'ASC')
            .getRawMany();
        return rows.map((r) => ({
            courseId: r.courseId,
            courseName: r.courseName,
            courseCode: r.courseCode,
            count: Number(r.count),
        }));
    }
    async findAllStudent(student, query) {
        if (!student.departmentId) {
            throw new common_1.NotFoundException('Student department not found');
        }
        const qb = this.examinationsRepository
            .createQueryBuilder('exam')
            .innerJoinAndSelect('exam.course', 'course')
            .where('exam.deletedAt IS NULL')
            .andWhere('exam.departmentId = :departmentId', {
            departmentId: student.departmentId,
        })
            .andWhere('exam.conversionStatus IN (:...readyStatuses)', {
            readyStatuses: [resource_enums_1.ConversionStatus.READY, resource_enums_1.ConversionStatus.NOT_REQUIRED],
        });
        if (query.year !== undefined) {
            qb.andWhere('exam.year = :year', { year: query.year });
        }
        if (query.courseId) {
            qb.andWhere('exam.courseId = :courseId', { courseId: query.courseId });
        }
        if (query.type) {
            qb.andWhere('exam.type = :type', { type: query.type });
        }
        if (query.semester !== undefined) {
            qb.andWhere('exam.semester = :semester', { semester: query.semester });
        }
        const term = query.search?.trim();
        if (term) {
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('exam.title ILIKE :term', { term: `%${term}%` })
                    .orWhere('course.name ILIKE :term', { term: `%${term}%` })
                    .orWhere('course.code ILIKE :term', { term: `%${term}%` });
            }));
        }
        qb.orderBy('exam.year', 'DESC')
            .addOrderBy('course.name', 'ASC')
            .skip(query.skip)
            .take(query.limit);
        const [items, total] = await qb.getManyAndCount();
        return (0, pagination_helper_1.createPaginatedResponse)(items.map((item) => this.toStudentResponse(item)), total, query);
    }
    async findOneStudent(student, id) {
        const exam = await this.examinationsRepository.findOne({
            where: { id },
            relations: { course: true },
        });
        if (!exam ||
            exam.deletedAt !== null ||
            exam.departmentId !== student.departmentId ||
            (exam.conversionStatus !== resource_enums_1.ConversionStatus.READY &&
                exam.conversionStatus !== resource_enums_1.ConversionStatus.NOT_REQUIRED)) {
            throw new common_1.NotFoundException('Examination not found');
        }
        return this.toStudentResponse(exam);
    }
    async accessStudentExamination(student, id) {
        const exam = await this.examinationsRepository.findOne({ where: { id } });
        if (!exam) {
            throw new common_1.NotFoundException('Examination not found');
        }
        if (!exam.viewStorageKey || !exam.viewMimeType) {
            throw new common_1.BadRequestException('Examination view rendition is unavailable');
        }
        await this.accessPolicy.assertCanAccess(student, exam);
        const signed = await this.storageService.createSignedGetUrl({
            key: exam.viewStorageKey,
            contentType: exam.viewMimeType,
            contentDisposition: 'inline',
        });
        return {
            url: signed.url,
            expiresAt: signed.expiresAt,
            kind: exam.fileKind,
            mimeType: exam.viewMimeType,
        };
    }
    async findAdminExamOrFail(user, id) {
        const exam = await this.examinationsRepository.findOne({
            where: { id },
            relations: { course: true },
        });
        if (!exam || exam.deletedAt !== null) {
            throw new common_1.NotFoundException('Examination not found');
        }
        if (user.role === roles_enum_1.Role.ADMIN && exam.facultyId !== user.facultyId) {
            throw new common_1.NotFoundException('Examination not found');
        }
        return exam;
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
exports.ExaminationsService = ExaminationsService;
exports.ExaminationsService = ExaminationsService = ExaminationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(examination_entity_1.Examination)),
    __param(1, (0, typeorm_1.InjectRepository)(examination_access_entity_1.ExaminationAccess)),
    __param(2, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(6, (0, common_1.Inject)(storage_service_interface_1.STORAGE_SERVICE)),
    __param(7, (0, common_1.Inject)(examination_access_policy_1.EXAMINATION_ACCESS_POLICY)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        academic_scope_service_1.AcademicScopeService,
        file_validation_service_1.FileValidationService,
        conversion_service_1.ConversionService, Object, Object])
], ExaminationsService);
//# sourceMappingURL=examinations.service.js.map