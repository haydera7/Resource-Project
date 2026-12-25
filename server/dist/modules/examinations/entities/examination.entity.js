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
exports.Examination = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../../common/entities/base.entity");
const course_entity_1 = require("../../academic/entities/course.entity");
const department_entity_1 = require("../../academic/entities/department.entity");
const faculty_entity_1 = require("../../academic/entities/faculty.entity");
const resource_enums_1 = require("../../resources/enums/resource.enums");
const user_entity_1 = require("../../users/entities/user.entity");
const examination_type_enum_1 = require("../enums/examination-type.enum");
let Examination = class Examination extends base_entity_1.BaseEntity {
    title;
    facultyId;
    faculty;
    departmentId;
    department;
    courseId;
    course;
    year;
    semester;
    type;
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
    deletedAt;
};
exports.Examination = Examination;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], Examination.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'faculty_id', type: 'uuid' }),
    __metadata("design:type", String)
], Examination.prototype, "facultyId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => faculty_entity_1.Faculty, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'faculty_id' }),
    __metadata("design:type", faculty_entity_1.Faculty)
], Examination.prototype, "faculty", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'department_id', type: 'uuid' }),
    __metadata("design:type", String)
], Examination.prototype, "departmentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => department_entity_1.Department, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'department_id' }),
    __metadata("design:type", department_entity_1.Department)
], Examination.prototype, "department", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'course_id', type: 'uuid' }),
    __metadata("design:type", String)
], Examination.prototype, "courseId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'course_id' }),
    __metadata("design:type", course_entity_1.Course)
], Examination.prototype, "course", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], Examination.prototype, "year", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', nullable: true }),
    __metadata("design:type", Object)
], Examination.prototype, "semester", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: examination_type_enum_1.ExaminationType,
        enumName: 'examination_type_enum',
    }),
    __metadata("design:type", String)
], Examination.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'file_kind',
        type: 'enum',
        enum: resource_enums_1.FileKind,
        enumName: 'resource_file_kind_enum',
    }),
    __metadata("design:type", String)
], Examination.prototype, "fileKind", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'original_storage_key', type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], Examination.prototype, "originalStorageKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'original_name', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], Examination.prototype, "originalName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'original_mime_type', type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], Examination.prototype, "originalMimeType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'original_size_bytes', type: 'bigint' }),
    __metadata("design:type", String)
], Examination.prototype, "originalSizeBytes", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'view_storage_key',
        type: 'varchar',
        length: 500,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Examination.prototype, "viewStorageKey", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'view_mime_type',
        type: 'varchar',
        length: 150,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Examination.prototype, "viewMimeType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'view_size_bytes', type: 'bigint', nullable: true }),
    __metadata("design:type", Object)
], Examination.prototype, "viewSizeBytes", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'conversion_status',
        type: 'enum',
        enum: resource_enums_1.ConversionStatus,
        enumName: 'resource_conversion_status_enum',
        default: resource_enums_1.ConversionStatus.NOT_REQUIRED,
    }),
    __metadata("design:type", String)
], Examination.prototype, "conversionStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'conversion_error', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Examination.prototype, "conversionError", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'conversion_attempts', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Examination.prototype, "conversionAttempts", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'uploader_id', type: 'uuid' }),
    __metadata("design:type", String)
], Examination.prototype, "uploaderId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'uploader_id' }),
    __metadata("design:type", user_entity_1.User)
], Examination.prototype, "uploader", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], Examination.prototype, "deletedAt", void 0);
exports.Examination = Examination = __decorate([
    (0, typeorm_1.Entity)('examinations'),
    (0, typeorm_1.Index)('idx_examinations_department_year', ['departmentId', 'year']),
    (0, typeorm_1.Index)('idx_examinations_course_year', ['courseId', 'year']),
    (0, typeorm_1.Index)('idx_examinations_type', ['type'])
], Examination);
//# sourceMappingURL=examination.entity.js.map