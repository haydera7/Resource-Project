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
exports.ListAdminPaymentsQueryDto = exports.ListStudentPaymentsQueryDto = exports.RejectPaymentDto = exports.SubmitPaymentDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const pagination_query_dto_1 = require("../../../common/dto/pagination-query.dto");
const payment_enums_1 = require("../enums/payment.enums");
const trimString = ({ value }) => typeof value === 'string' ? value.trim() : value;
class SubmitPaymentDto {
    planId;
    bankAccountId;
    transactionReference;
}
exports.SubmitPaymentDto = SubmitPaymentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], SubmitPaymentDto.prototype, "planId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], SubmitPaymentDto.prototype, "bankAccountId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'FT2512345678',
        description: '4 to 64 characters of letters, digits, -, _, or /',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (typeof value !== 'string')
            return value;
        const t = value.trim();
        return t.length > 0 ? t : undefined;
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[A-Za-z0-9\-_/]{4,64}$/, {
        message: 'Transaction reference must be 4 to 64 characters of letters, digits, hyphen, underscore, or slash',
    }),
    __metadata("design:type", String)
], SubmitPaymentDto.prototype, "transactionReference", void 0);
class RejectPaymentDto {
    reason;
}
exports.RejectPaymentDto = RejectPaymentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Transaction reference could not be verified.' }),
    (0, class_transformer_1.Transform)(trimString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Length)(3, 500),
    __metadata("design:type", String)
], RejectPaymentDto.prototype, "reason", void 0);
class ListStudentPaymentsQueryDto extends pagination_query_dto_1.PaginationQueryDto {
}
exports.ListStudentPaymentsQueryDto = ListStudentPaymentsQueryDto;
class ListAdminPaymentsQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    status;
    planId;
    bankAccountId;
    fromDate;
    toDate;
    flagged;
    search;
}
exports.ListAdminPaymentsQueryDto = ListAdminPaymentsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: payment_enums_1.PaymentStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(payment_enums_1.PaymentStatus),
    __metadata("design:type", String)
], ListAdminPaymentsQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ListAdminPaymentsQueryDto.prototype, "planId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ListAdminPaymentsQueryDto.prototype, "bankAccountId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'ISO date start (inclusive)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ListAdminPaymentsQueryDto.prototype, "fromDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'ISO date end (inclusive)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ListAdminPaymentsQueryDto.prototype, "toDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter payments that have flags' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === 'true' || value === true)
            return true;
        if (value === 'false' || value === false)
            return false;
        return undefined;
    }),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ListAdminPaymentsQueryDto.prototype, "flagged", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Search by student name, email, or transaction reference',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], ListAdminPaymentsQueryDto.prototype, "search", void 0);
//# sourceMappingURL=payments.dto.js.map