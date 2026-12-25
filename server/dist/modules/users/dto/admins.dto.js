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
exports.ListAdminsQueryDto = exports.ResetAdminPasswordDto = exports.UpdateAdminDto = exports.CreateAdminDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const user_status_enum_1 = require("../../../common/constants/user-status.enum");
const pagination_query_dto_1 = require("../../../common/dto/pagination-query.dto");
const password_helper_1 = require("../../../common/helpers/password.helper");
class CreateAdminDto {
    fullName;
    email;
    password;
    phone;
    facultyId;
}
exports.CreateAdminDto = CreateAdminDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Dr. Kebede Tadesse' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], CreateAdminDto.prototype, "fullName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'kebede.admin@ju.edu.et' }),
    (0, class_transformer_1.Transform)(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateAdminDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'AdminPass123', minLength: 8 }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(password_helper_1.PASSWORD_POLICY_REGEX, { message: password_helper_1.PASSWORD_POLICY_MESSAGE }),
    __metadata("design:type", String)
], CreateAdminDto.prototype, "password", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '+251911223344' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(30),
    __metadata("design:type", String)
], CreateAdminDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateAdminDto.prototype, "facultyId", void 0);
class UpdateAdminDto {
    fullName;
    facultyId;
    status;
}
exports.UpdateAdminDto = UpdateAdminDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Dr. Kebede Tadesse' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], UpdateAdminDto.prototype, "fullName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], UpdateAdminDto.prototype, "facultyId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: user_status_enum_1.UserStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(user_status_enum_1.UserStatus),
    __metadata("design:type", String)
], UpdateAdminDto.prototype, "status", void 0);
class ResetAdminPasswordDto {
    newPassword;
}
exports.ResetAdminPasswordDto = ResetAdminPasswordDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'NewAdminPass123', minLength: 8 }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(password_helper_1.PASSWORD_POLICY_REGEX, { message: password_helper_1.PASSWORD_POLICY_MESSAGE }),
    __metadata("design:type", String)
], ResetAdminPasswordDto.prototype, "newPassword", void 0);
class ListAdminsQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    search;
}
exports.ListAdminsQueryDto = ListAdminsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Case-insensitive search on fullName or email',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], ListAdminsQueryDto.prototype, "search", void 0);
//# sourceMappingURL=admins.dto.js.map