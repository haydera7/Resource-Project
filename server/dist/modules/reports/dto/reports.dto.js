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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FacultyOverviewQueryDto = exports.SubscriptionsReportQueryDto = exports.StudentsReportQueryDto = exports.DateRangeQueryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const user_status_enum_1 = require("../../../common/constants/user-status.enum");
const pagination_query_dto_1 = require("../../../common/dto/pagination-query.dto");
const subscription_status_enum_1 = require("../../subscriptions/enums/subscription-status.enum");
class DateRangeQueryDto {
    from;
    to;
}
exports.DateRangeQueryDto = DateRangeQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Start date (inclusive) in Africa/Addis_Ababa (YYYY-MM-DD)',
        example: '2026-04-01',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'from must be in YYYY-MM-DD format',
    }),
    __metadata("design:type", String)
], DateRangeQueryDto.prototype, "from", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'End date (inclusive) in Africa/Addis_Ababa (YYYY-MM-DD)',
        example: '2026-04-30',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'to must be in YYYY-MM-DD format',
    }),
    __metadata("design:type", String)
], DateRangeQueryDto.prototype, "to", void 0);
class StudentsReportQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    search;
    facultyId;
    departmentId;
    planId;
    status;
    subscriptionStatus;
}
exports.StudentsReportQueryDto = StudentsReportQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Search by student full name or email' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], StudentsReportQueryDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by faculty ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], StudentsReportQueryDto.prototype, "facultyId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by department ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], StudentsReportQueryDto.prototype, "departmentId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by current plan ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], StudentsReportQueryDto.prototype, "planId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by student account status',
        enum: user_status_enum_1.UserStatus,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(user_status_enum_1.UserStatus),
    __metadata("design:type", String)
], StudentsReportQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by current subscription status',
        enum: subscription_status_enum_1.SubscriptionStatus,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(subscription_status_enum_1.SubscriptionStatus),
    __metadata("design:type", String)
], StudentsReportQueryDto.prototype, "subscriptionStatus", void 0);
class SubscriptionsReportQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    status;
    planId;
    expiringWithinDays;
}
exports.SubscriptionsReportQueryDto = SubscriptionsReportQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: subscription_status_enum_1.SubscriptionStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(subscription_status_enum_1.SubscriptionStatus),
    __metadata("design:type", String)
], SubscriptionsReportQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by plan ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], SubscriptionsReportQueryDto.prototype, "planId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter active subscriptions expiring within N days',
        minimum: 1,
        maximum: 365,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(365),
    __metadata("design:type", Number)
], SubscriptionsReportQueryDto.prototype, "expiringWithinDays", void 0);
class FacultyOverviewQueryDto {
    facultyId;
}
exports.FacultyOverviewQueryDto = FacultyOverviewQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Target faculty ID. Required for SUPER_ADMIN. For ADMIN, omitting uses their own faculty; passing another faculty returns 403.',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], FacultyOverviewQueryDto.prototype, "facultyId", void 0);
//# sourceMappingURL=reports.dto.js.map