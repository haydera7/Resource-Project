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
exports.ExaminationAccess = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../../common/entities/base.entity");
const subscription_entity_1 = require("../../subscriptions/entities/subscription.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const examination_entity_1 = require("./examination.entity");
let ExaminationAccess = class ExaminationAccess extends base_entity_1.BaseEntity {
    studentId;
    student;
    examinationId;
    examination;
    subscriptionId;
    subscription;
    firstAccessedAt;
    lastAccessedAt;
    accessCount;
};
exports.ExaminationAccess = ExaminationAccess;
__decorate([
    (0, typeorm_1.Column)({ name: 'student_id', type: 'uuid' }),
    __metadata("design:type", String)
], ExaminationAccess.prototype, "studentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'student_id' }),
    __metadata("design:type", user_entity_1.User)
], ExaminationAccess.prototype, "student", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'examination_id', type: 'uuid' }),
    __metadata("design:type", String)
], ExaminationAccess.prototype, "examinationId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => examination_entity_1.Examination, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'examination_id' }),
    __metadata("design:type", examination_entity_1.Examination)
], ExaminationAccess.prototype, "examination", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'subscription_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], ExaminationAccess.prototype, "subscriptionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => subscription_entity_1.Subscription, { onDelete: 'RESTRICT', nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'subscription_id' }),
    __metadata("design:type", Object)
], ExaminationAccess.prototype, "subscription", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'first_accessed_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], ExaminationAccess.prototype, "firstAccessedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_accessed_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], ExaminationAccess.prototype, "lastAccessedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'access_count', type: 'int', default: 1 }),
    __metadata("design:type", Number)
], ExaminationAccess.prototype, "accessCount", void 0);
exports.ExaminationAccess = ExaminationAccess = __decorate([
    (0, typeorm_1.Entity)('examination_accesses'),
    (0, typeorm_1.Index)('uq_examination_accesses_student_exam_sub', ['studentId', 'examinationId', 'subscriptionId'], {
        unique: true,
        where: '"subscription_id" IS NOT NULL',
    })
], ExaminationAccess);
//# sourceMappingURL=examination-access.entity.js.map