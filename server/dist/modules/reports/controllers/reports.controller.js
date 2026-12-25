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
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../../common/decorators/roles.decorator");
const reports_dto_1 = require("../dto/reports.dto");
const reports_service_1 = require("../services/reports.service");
let ReportsController = class ReportsController {
    reportsService;
    constructor(reportsService) {
        this.reportsService = reportsService;
    }
    getPaymentsSummary(query) {
        return this.reportsService.getPaymentsSummary(query);
    }
    getPaymentsTimeseries(query) {
        return this.reportsService.getPaymentsTimeseries(query);
    }
    getSystemOverview(user) {
        return this.reportsService.getSystemOverview(user);
    }
    getStudentsReport(query) {
        return this.reportsService.getStudentsReport(query);
    }
    getStudentDetailReport(id) {
        return this.reportsService.getStudentDetailReport(id);
    }
    getSubscriptionsReport(query) {
        return this.reportsService.getSubscriptionsReport(query);
    }
    getFacultyOverview(user, query) {
        return this.reportsService.getFacultyOverview(user, query.facultyId);
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('payments/summary'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Payment dashboard summary (SUPER_ADMIN only)',
        description: 'Returns total, pending, approved, rejected, flaggedPending, oldestPendingAt, and totalApprovedAmount as a decimal string. All counts and date filters are evaluated by submittedAt in Africa/Addis_Ababa.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment summary' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Only SUPER_ADMIN allowed' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [reports_dto_1.DateRangeQueryDto]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getPaymentsSummary", null);
__decorate([
    (0, common_1.Get)('payments/timeseries'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Payment daily timeseries (SUPER_ADMIN only)',
        description: 'Returns daily buckets in Africa/Addis_Ababa (submissions, approved, rejected, approvedAmount) with empty days filled with zeros. Range is limited to 366 days.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Daily payment timeseries' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid or >366 day range' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Only SUPER_ADMIN allowed' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [reports_dto_1.DateRangeQueryDto]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getPaymentsTimeseries", null);
__decorate([
    (0, common_1.Get)('system/overview'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'System-wide overview statistics (SUPER_ADMIN only)',
        description: 'Aggregated counts for students, admins, faculties, departments, courses, resources, examinations, and subscriptions. Cached in memory for ~30 seconds (keyed by role).',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'System overview statistics' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Only SUPER_ADMIN allowed' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getSystemOverview", null);
__decorate([
    (0, common_1.Get)('students'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Paginated students report (SUPER_ADMIN only)',
        description: 'Lists students with faculty, department, current plan, and subscription status. Never returns password hashes, tokens, or payment evidence.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Paginated students report' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Only SUPER_ADMIN allowed' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [reports_dto_1.StudentsReportQueryDto]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getStudentsReport", null);
__decorate([
    (0, common_1.Get)('students/:id'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Single student report (SUPER_ADMIN only)',
        description: 'Returns student profile, current subscription with usage per limit type, and payment history.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Student detail report' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Student not found' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Only SUPER_ADMIN allowed' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getStudentDetailReport", null);
__decorate([
    (0, common_1.Get)('subscriptions'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Paginated subscriptions report (SUPER_ADMIN only)',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Paginated subscriptions report' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Only SUPER_ADMIN allowed' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [reports_dto_1.SubscriptionsReportQueryDto]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getSubscriptionsReport", null);
__decorate([
    (0, common_1.Get)('faculty/overview'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN, roles_enum_1.Role.ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Faculty resource & examination overview (SUPER_ADMIN and ADMIN)',
        description: 'ADMIN is always limited to their assigned faculty (passing another facultyId returns 403; omitting it uses their own). SUPER_ADMIN must pass facultyId. Cached in memory for ~30 seconds keyed by role and faculty scope. Never returns student identities.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Faculty overview statistics' }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden (STUDENT or cross-faculty ADMIN request)',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, reports_dto_1.FacultyOverviewQueryDto]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getFacultyOverview", null);
exports.ReportsController = ReportsController = __decorate([
    (0, swagger_1.ApiTags)('Reports'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('reports'),
    __metadata("design:paramtypes", [reports_service_1.ReportsService])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map