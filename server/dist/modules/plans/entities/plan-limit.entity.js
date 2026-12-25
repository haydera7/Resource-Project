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
exports.PlanLimit = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../../common/entities/base.entity");
const plan_limit_type_enum_1 = require("../enums/plan-limit-type.enum");
const plan_entity_1 = require("./plan.entity");
let PlanLimit = class PlanLimit extends base_entity_1.BaseEntity {
    planId;
    plan;
    limitType;
    canAccess;
    maxItems;
};
exports.PlanLimit = PlanLimit;
__decorate([
    (0, typeorm_1.Column)({ name: 'plan_id', type: 'uuid' }),
    __metadata("design:type", String)
], PlanLimit.prototype, "planId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => plan_entity_1.Plan, (plan) => plan.limits, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'plan_id' }),
    __metadata("design:type", plan_entity_1.Plan)
], PlanLimit.prototype, "plan", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'limit_type',
        type: 'enum',
        enum: plan_limit_type_enum_1.PlanLimitType,
        enumName: 'plan_limit_type_enum',
    }),
    __metadata("design:type", String)
], PlanLimit.prototype, "limitType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'can_access', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], PlanLimit.prototype, "canAccess", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_items', type: 'int', nullable: true }),
    __metadata("design:type", Object)
], PlanLimit.prototype, "maxItems", void 0);
exports.PlanLimit = PlanLimit = __decorate([
    (0, typeorm_1.Entity)('plan_limits'),
    (0, typeorm_1.Index)('uq_plan_limits_plan_type', ['planId', 'limitType'], { unique: true })
], PlanLimit);
//# sourceMappingURL=plan-limit.entity.js.map