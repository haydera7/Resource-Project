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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExaminationsController = void 0;
const node_crypto_1 = require("node:crypto");
const node_os_1 = require("node:os");
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const multer_1 = require("multer");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../../common/decorators/roles.decorator");
const examinations_dto_1 = require("../dto/examinations.dto");
const examinations_service_1 = require("../services/examinations.service");
const tempDiskStorage = (0, multer_1.diskStorage)({
    destination: (0, node_os_1.tmpdir)(),
    filename: (_req, _file, cb) => {
        cb(null, `srms-exam-upload-${(0, node_crypto_1.randomUUID)()}`);
    },
});
let ExaminationsController = class ExaminationsController {
    examinationsService;
    constructor(examinationsService) {
        this.examinationsService = examinationsService;
    }
    create(user, dto, file) {
        if (!file) {
            throw new common_1.BadRequestException('File is required');
        }
        return this.examinationsService.create(user, dto, file);
    }
    findAll(user, query) {
        return this.examinationsService.findAllAdmin(user, query);
    }
    findOne(user, id) {
        return this.examinationsService.findOneAdmin(user, id);
    }
    update(user, id, dto) {
        return this.examinationsService.update(user, id, dto);
    }
    replaceFile(user, id, file) {
        if (!file) {
            throw new common_1.BadRequestException('File is required');
        }
        return this.examinationsService.replaceFile(user, id, file);
    }
    retryConversion(user, id) {
        return this.examinationsService.retryConversion(user, id);
    }
    previewUrl(user, id) {
        return this.examinationsService.getAdminPreviewUrl(user, id);
    }
    remove(user, id) {
        return this.examinationsService.remove(user, id);
    }
};
exports.ExaminationsController = ExaminationsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', { storage: tempDiskStorage })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['file', 'title', 'departmentId', 'courseId', 'year', 'type'],
            properties: {
                file: { type: 'string', format: 'binary' },
                title: { type: 'string' },
                departmentId: { type: 'string', format: 'uuid' },
                courseId: { type: 'string', format: 'uuid' },
                year: { type: 'integer', minimum: 1900, maximum: 2100 },
                type: {
                    type: 'string',
                    enum: ['MIDTERM', 'FINAL', 'SUPPLEMENTARY', 'QUIZ', 'OTHER'],
                },
                semester: { type: 'integer', minimum: 1, maximum: 12 },
            },
        },
    }),
    (0, swagger_1.ApiOperation)({
        summary: 'Upload a previous examination (PDF, DOC, DOCX, or image; SUPER_ADMIN or ADMIN within assigned faculty).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, examinations_dto_1.CreateExaminationDto, Object]),
    __metadata("design:returntype", void 0)
], ExaminationsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'List examinations (paginated, searchable by title/course; ADMIN scoped to own faculty).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, examinations_dto_1.ListAdminExaminationsQueryDto]),
    __metadata("design:returntype", void 0)
], ExaminationsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get examination details (ADMIN scoped to own faculty; 404 for cross-faculty IDs).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ExaminationsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Update examination metadata (course must belong to the same department).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, examinations_dto_1.UpdateExaminationDto]),
    __metadata("design:returntype", void 0)
], ExaminationsController.prototype, "update", null);
__decorate([
    (0, common_1.Put)(':id/file'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', { storage: tempDiskStorage })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['file'],
            properties: {
                file: { type: 'string', format: 'binary' },
            },
        },
    }),
    (0, swagger_1.ApiOperation)({
        summary: 'Replace examination file, re-run conversion, and delete old objects.',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], ExaminationsController.prototype, "replaceFile", null);
__decorate([
    (0, common_1.Post)(':id/retry-conversion'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Retry a FAILED examination conversion.' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ExaminationsController.prototype, "retryConversion", null);
__decorate([
    (0, common_1.Get)(':id/preview-url'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get short-lived signed inline preview URL for admin (faculty-scoped).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ExaminationsController.prototype, "previewUrl", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Soft-delete an examination and delete its stored objects.',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ExaminationsController.prototype, "remove", null);
exports.ExaminationsController = ExaminationsController = __decorate([
    (0, swagger_1.ApiTags)('Examinations (Admin)'),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN, roles_enum_1.Role.ADMIN),
    (0, common_1.Controller)('examinations'),
    __metadata("design:paramtypes", [examinations_service_1.ExaminationsService])
], ExaminationsController);
//# sourceMappingURL=examinations.controller.js.map