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
exports.PaymentVerification = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const payment_enums_1 = require("../enums/payment.enums");
const payment_entity_1 = require("./payment.entity");
let PaymentVerification = class PaymentVerification {
    id;
    paymentId;
    payment;
    decision;
    reason;
    verifiedById;
    verifiedBy;
    decidedAt;
};
exports.PaymentVerification = PaymentVerification;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PaymentVerification.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'payment_id', type: 'uuid', unique: true }),
    __metadata("design:type", String)
], PaymentVerification.prototype, "paymentId", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => payment_entity_1.Payment, (p) => p.verification, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'payment_id' }),
    __metadata("design:type", payment_entity_1.Payment)
], PaymentVerification.prototype, "payment", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: payment_enums_1.PaymentDecision,
        enumName: 'payment_decision_enum',
    }),
    __metadata("design:type", String)
], PaymentVerification.prototype, "decision", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], PaymentVerification.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'verified_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], PaymentVerification.prototype, "verifiedById", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'verified_by_id' }),
    __metadata("design:type", user_entity_1.User)
], PaymentVerification.prototype, "verifiedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'decided_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PaymentVerification.prototype, "decidedAt", void 0);
exports.PaymentVerification = PaymentVerification = __decorate([
    (0, typeorm_1.Entity)('payment_verifications')
], PaymentVerification);
//# sourceMappingURL=payment-verification.entity.js.map