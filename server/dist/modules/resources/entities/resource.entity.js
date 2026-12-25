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
exports.Resource = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../../common/entities/base.entity");
const department_entity_1 = require("../../academic/entities/department.entity");
const faculty_entity_1 = require("../../academic/entities/faculty.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const resource_enums_1 = require("../enums/resource.enums");
const category_entity_1 = require("./category.entity");
let Resource = class Resource extends base_entity_1.BaseEntity {
    title;
    description;
    facultyId;
    faculty;
    departmentId;
    department;
    categoryId;
    category;
    semester;
    fileKind;
    originalStorageKey;
    originalName;
    originalMimeType;
    originalSizeBytes;
    viewStorageKey;
    viewMimeType;
    viewSizeBytes;
    conversionStatus;
    conversionError;
    conversionAttempts;
    uploaderId;
    uploader;
    status;
    publishedAt;
    deletedAt;
};
exports.Resource = Resource;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], Resource.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Resource.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'faculty_id', type: 'uuid' }),
    __metadata("design:type", String)
], Resource.prototype, "facultyId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => faculty_entity_1.Faculty, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'faculty_id' }),
    __metadata("design:type", faculty_entity_1.Faculty)
], Resource.prototype, "faculty", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'department_id', type: 'uuid' }),
    __metadata("design:type", String)
], Resource.prototype, "departmentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => department_entity_1.Department, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'department_id' }),
    __metadata("design:type", department_entity_1.Department)
], Resource.prototype, "department", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'category_id', type: 'uuid' }),
    __metadata("design:type", String)
], Resource.prototype, "categoryId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => category_entity_1.Category, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'category_id' }),
    __metadata("design:type", category_entity_1.Category)
], Resource.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', nullable: true }),
    __metadata("design:type", Object)
], Resource.prototype, "semester", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'file_kind',
        type: 'enum',
        enum: resource_enums_1.FileKind,
        enumName: 'resource_file_kind_enum',
    }),
    __metadata("design:type", String)
], Resource.prototype, "fileKind", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'original_storage_key', type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], Resource.prototype, "originalStorageKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'original_name', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], Resource.prototype, "originalName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'original_mime_type', type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], Resource.prototype, "originalMimeType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'original_size_bytes', type: 'bigint' }),
    __metadata("design:type", String)
], Resource.prototype, "originalSizeBytes", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'view_storage_key',
        type: 'varchar',
        length: 500,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Resource.prototype, "viewStorageKey", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'view_mime_type',
        type: 'varchar',
        length: 150,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Resource.prototype, "viewMimeType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'view_size_bytes', type: 'bigint', nullable: true }),
    __metadata("design:type", Object)
], Resource.prototype, "viewSizeBytes", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'conversion_status',
        type: 'enum',
        enum: resource_enums_1.ConversionStatus,
        enumName: 'resource_conversion_status_enum',
        default: resource_enums_1.ConversionStatus.NOT_REQUIRED,
    }),
    __metadata("design:type", String)
], Resource.prototype, "conversionStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'conversion_error', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Resource.prototype, "conversionError", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'conversion_attempts', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Resource.prototype, "conversionAttempts", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'uploader_id', type: 'uuid' }),
    __metadata("design:type", String)
], Resource.prototype, "uploaderId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'uploader_id' }),
    __metadata("design:type", user_entity_1.User)
], Resource.prototype, "uploader", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: resource_enums_1.ResourceStatus,
        enumName: 'resource_status_enum',
        default: resource_enums_1.ResourceStatus.DRAFT,
    }),
    __metadata("design:type", String)
], Resource.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'published_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], Resource.prototype, "publishedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], Resource.prototype, "deletedAt", void 0);
exports.Resource = Resource = __decorate([
    (0, typeorm_1.Entity)('resources'),
    (0, typeorm_1.Index)('idx_resources_department_id', ['departmentId']),
    (0, typeorm_1.Index)('idx_resources_category_id', ['categoryId']),
    (0, typeorm_1.Index)('idx_resources_status', ['status']),
    (0, typeorm_1.Index)('idx_resources_conversion_status', ['conversionStatus'])
], Resource);
//# sourceMappingURL=resource.entity.js.map