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
exports.ListBankAccountAuditLogsQueryDto = exports.ListBankAccountsQueryDto = exports.UpdateBankAccountDto = exports.CreateBankAccountDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const pagination_query_dto_1 = require("../../../common/dto/pagination-query.dto");
const bank_account_enums_1 = require("../enums/bank-account.enums");
const bank_account_helpers_1 = require("../helpers/bank-account.helpers");
const trimBankText = ({ value }) => typeof value === 'string' ? (0, bank_account_helpers_1.normalizeBankText)(value) : value;
const trimAccountNumber = ({ value }) => typeof value === 'string' ? (0, bank_account_helpers_1.normalizeAccountNumber)(value) : value;
const trimOptionalText = ({ value }) => {
    if (typeof value !== 'string')
        return value;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
};
class CreateBankAccountDto {
    bankName;
    holderName;
    accountNumber;
    type;
    status;
    instructions;
}
exports.CreateBankAccountDto = CreateBankAccountDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Commercial Bank of Ethiopia' }),
    (0, class_transformer_1.Transform)(trimBankText),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Bank name is required' }),
    (0, class_validator_1.MaxLength)(120),
    __metadata("design:type", String)
], CreateBankAccountDto.prototype, "bankName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Jimma University SRMS' }),
    (0, class_transformer_1.Transform)(trimBankText),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Account holder name is required' }),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], CreateBankAccountDto.prototype, "holderName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1000-0000-1234' }),
    (0, class_transformer_1.Transform)(trimAccountNumber),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[A-Za-z0-9 -]{4,30}$/, {
        message: 'Account number must be 4 to 30 characters using letters, digits, spaces, or hyphens',
    }),
    __metadata("design:type", String)
], CreateBankAccountDto.prototype, "accountNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: bank_account_enums_1.BankAccountType, example: bank_account_enums_1.BankAccountType.BANK }),
    (0, class_validator_1.IsEnum)(bank_account_enums_1.BankAccountType),
    __metadata("design:type", String)
], CreateBankAccountDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: bank_account_enums_1.BankAccountStatus,
        default: bank_account_enums_1.BankAccountStatus.ACTIVE,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(bank_account_enums_1.BankAccountStatus),
    __metadata("design:type", String)
], CreateBankAccountDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'Include your full name and student ID in the transfer reason.',
        nullable: true,
    }),
    (0, class_transformer_1.Transform)(trimOptionalText),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(1000),
    (0, class_validator_1.Matches)(/^[^<>]*$/, {
        message: 'Instructions must be plain text without HTML or markup tags',
    }),
    __metadata("design:type", Object)
], CreateBankAccountDto.prototype, "instructions", void 0);
class UpdateBankAccountDto {
    bankName;
    holderName;
    accountNumber;
    type;
    instructions;
}
exports.UpdateBankAccountDto = UpdateBankAccountDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Commercial Bank of Ethiopia' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(trimBankText),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Bank name cannot be empty' }),
    (0, class_validator_1.MaxLength)(120),
    __metadata("design:type", String)
], UpdateBankAccountDto.prototype, "bankName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Jimma University SRMS' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(trimBankText),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Account holder name cannot be empty' }),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], UpdateBankAccountDto.prototype, "holderName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '1000-0000-5678' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(trimAccountNumber),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[A-Za-z0-9 -]{4,30}$/, {
        message: 'Account number must be 4 to 30 characters using letters, digits, spaces, or hyphens',
    }),
    __metadata("design:type", String)
], UpdateBankAccountDto.prototype, "accountNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: bank_account_enums_1.BankAccountType }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(bank_account_enums_1.BankAccountType),
    __metadata("design:type", String)
], UpdateBankAccountDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(trimOptionalText),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(1000),
    (0, class_validator_1.Matches)(/^[^<>]*$/, {
        message: 'Instructions must be plain text without HTML or markup tags',
    }),
    __metadata("design:type", Object)
], UpdateBankAccountDto.prototype, "instructions", void 0);
class ListBankAccountsQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    search;
    status;
    type;
}
exports.ListBankAccountsQueryDto = ListBankAccountsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Search by bank name, holder name, or account number',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], ListBankAccountsQueryDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: bank_account_enums_1.BankAccountStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(bank_account_enums_1.BankAccountStatus),
    __metadata("design:type", String)
], ListBankAccountsQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: bank_account_enums_1.BankAccountType }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(bank_account_enums_1.BankAccountType),
    __metadata("design:type", String)
], ListBankAccountsQueryDto.prototype, "type", void 0);
class ListBankAccountAuditLogsQueryDto extends pagination_query_dto_1.PaginationQueryDto {
}
exports.ListBankAccountAuditLogsQueryDto = ListBankAccountAuditLogsQueryDto;
//# sourceMappingURL=bank-accounts.dto.js.map