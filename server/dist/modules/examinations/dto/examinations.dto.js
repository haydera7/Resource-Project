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
exports.ListStudentExaminationsQueryDto = exports.ListAdminExaminationsQueryDto = exports.UpdateExaminationDto = exports.CreateExaminationDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const pagination_query_dto_1 = require("../../../common/dto/pagination-query.dto");
const resource_enums_1 = require("../../resources/enums/resource.enums");
const examination_type_enum_1 = require("../enums/examination-type.enum");
class CreateExaminationDto {
    title;
    departmentId;
    courseId;
    year;
    type;
    semester;
}
exports.CreateExaminationDto = CreateExaminationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Algorithms Final Exam 2025' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateExaminationDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateExaminationDto.prototype, "departmentId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateExaminationDto.prototype, "courseId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2025, minimum: 1900, maximum: 2100 }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1900),
    (0, class_validator_1.Max)(2100),
    __metadata("design:type", Number)
], CreateExaminationDto.prototype, "year", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: examination_type_enum_1.ExaminationType }),
    (0, class_validator_1.IsEnum)(examination_type_enum_1.ExaminationType),
    __metadata("design:type", String)
], CreateExaminationDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 1, minimum: 1, maximum: 12 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(12),
    __metadata("design:type", Number)
], CreateExaminationDto.prototype, "semester", void 0);
class UpdateExaminationDto {
    title;
    courseId;
    year;
    type;
    semester;
}
exports.UpdateExaminationDto = UpdateExaminationDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Algorithms Final Exam 2025' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], UpdateExaminationDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], UpdateExaminationDto.prototype, "courseId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 2025, minimum: 1900, maximum: 2100 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1900),
    (0, class_validator_1.Max)(2100),
    __metadata("design:type", Number)
], UpdateExaminationDto.prototype, "year", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: examination_type_enum_1.ExaminationType }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(examination_type_enum_1.ExaminationType),
    __metadata("design:type", String)
], UpdateExaminationDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 1, minimum: 1, maximum: 12, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(12),
    __metadata("design:type", Object)
], UpdateExaminationDto.prototype, "semester", void 0);
class ListAdminExaminationsQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    search;
    departmentId;
    courseId;
    year;
    type;
    semester;
    conversionStatus;
}
exports.ListAdminExaminationsQueryDto = ListAdminExaminationsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Search by title, course name, or course code',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], ListAdminExaminationsQueryDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ListAdminExaminationsQueryDto.prototype, "departmentId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ListAdminExaminationsQueryDto.prototype, "courseId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 2025, minimum: 1900, maximum: 2100 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1900),
    (0, class_validator_1.Max)(2100),
    __metadata("design:type", Number)
], ListAdminExaminationsQueryDto.prototype, "year", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: examination_type_enum_1.ExaminationType }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(examination_type_enum_1.ExaminationType),
    __metadata("design:type", String)
], ListAdminExaminationsQueryDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 1, minimum: 1, maximum: 12 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(12),
    __metadata("design:type", Number)
], ListAdminExaminationsQueryDto.prototype, "semester", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: resource_enums_1.ConversionStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(resource_enums_1.ConversionStatus),
    __metadata("design:type", String)
], ListAdminExaminationsQueryDto.prototype, "conversionStatus", void 0);
class ListStudentExaminationsQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    search;
    year;
    courseId;
    type;
    semester;
}
exports.ListStudentExaminationsQueryDto = ListStudentExaminationsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Search by title, course name, or course code',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], ListStudentExaminationsQueryDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 2025, minimum: 1900, maximum: 2100 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1900),
    (0, class_validator_1.Max)(2100),
    __metadata("design:type", Number)
], ListStudentExaminationsQueryDto.prototype, "year", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ListStudentExaminationsQueryDto.prototype, "courseId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: examination_type_enum_1.ExaminationType }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(examination_type_enum_1.ExaminationType),
    __metadata("design:type", String)
], ListStudentExaminationsQueryDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 1, minimum: 1, maximum: 12 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(12),
    __metadata("design:type", Number)
], ListStudentExaminationsQueryDto.prototype, "semester", void 0);
//# sourceMappingURL=examinations.dto.js.map