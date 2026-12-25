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
exports.StudentExaminationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../../common/decorators/roles.decorator");
const examinations_dto_1 = require("../dto/examinations.dto");
const examinations_service_1 = require("../services/examinations.service");
let StudentExaminationsController = class StudentExaminationsController {
    examinationsService;
    constructor(examinationsService) {
        this.examinationsService = examinationsService;
    }
    listYears(student) {
        return this.examinationsService.listStudentYears(student);
    }
    listYearCourses(student, year) {
        return this.examinationsService.listStudentYearCourses(student, year);
    }
    findAll(student, query) {
        return this.examinationsService.findAllStudent(student, query);
    }
    findOne(student, id) {
        return this.examinationsService.findOneStudent(student, id);
    }
    access(student, id) {
        return this.examinationsService.accessStudentExamination(student, id);
    }
};
exports.StudentExaminationsController = StudentExaminationsController;
__decorate([
    (0, common_1.Get)('years'),
    (0, swagger_1.ApiOperation)({
        summary: 'List years with available examinations in the student department, newest first.',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StudentExaminationsController.prototype, "listYears", null);
__decorate([
    (0, common_1.Get)('years/:year/courses'),
    (0, swagger_1.ApiOperation)({
        summary: 'List courses with available examinations for a given year in the student department.',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('year', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], StudentExaminationsController.prototype, "listYearCourses", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'List available examinations in the student department (paginated, filterable, searchable).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, examinations_dto_1.ListStudentExaminationsQueryDto]),
    __metadata("design:returntype", void 0)
], StudentExaminationsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get available examination metadata in the student department (404 otherwise).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], StudentExaminationsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(':id/access'),
    (0, throttler_1.Throttle)({ default: { limit: 20, ttl: 60_000 } }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Check ExaminationAccessPolicy, record ExaminationAccess, and return short-lived inline signed URL.',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], StudentExaminationsController.prototype, "access", null);
exports.StudentExaminationsController = StudentExaminationsController = __decorate([
    (0, swagger_1.ApiTags)('Student Examinations'),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.STUDENT),
    (0, common_1.Controller)('student/examinations'),
    __metadata("design:paramtypes", [examinations_service_1.ExaminationsService])
], StudentExaminationsController);
//# sourceMappingURL=student-examinations.controller.js.map