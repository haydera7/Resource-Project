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
exports.Payment = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../../common/entities/base.entity");
const bank_account_entity_1 = require("../../bank-accounts/entities/bank-account.entity");
const plan_entity_1 = require("../../plans/entities/plan.entity");
const subscription_entity_1 = require("../../subscriptions/entities/subscription.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const payment_enums_1 = require("../enums/payment.enums");
const payment_event_entity_1 = require("./payment-event.entity");
const payment_verification_entity_1 = require("./payment-verification.entity");
let Payment = class Payment extends base_entity_1.BaseEntity {
    studentId;
    student;
    planId;
    plan;
    bankAccountId;
    bankAccount;
    accountSnapshot;
    planSnapshot;
    expectedAmount;
    currency;
    institutionKey;
    transactionReference;
    normalizedReference;
    receiptStorageKey;
    receiptMimeType;
    receiptSizeBytes;
    receiptSha256;
    status;
    flags;
    idempotencyKey;
    subscriptionId;
    subscription;
    submittedAt;
    decidedAt;
    verification;
    events;
};
exports.Payment = Payment;
__decorate([
    (0, typeorm_1.Column)({ name: 'student_id', type: 'uuid' }),
    __metadata("design:type", String)
], Payment.prototype, "studentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'student_id' }),
    __metadata("design:type", user_entity_1.User)
], Payment.prototype, "student", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'plan_id', type: 'uuid' }),
    __metadata("design:type", String)
], Payment.prototype, "planId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => plan_entity_1.Plan, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'plan_id' }),
    __metadata("design:type", plan_entity_1.Plan)
], Payment.prototype, "plan", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'bank_account_id', type: 'uuid' }),
    __metadata("design:type", String)
], Payment.prototype, "bankAccountId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => bank_account_entity_1.BankAccount, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'bank_account_id' }),
    __metadata("design:type", bank_account_entity_1.BankAccount)
], Payment.prototype, "bankAccount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'account_snapshot', type: 'jsonb' }),
    __metadata("design:type", Object)
], Payment.prototype, "accountSnapshot", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'plan_snapshot', type: 'jsonb' }),
    __metadata("design:type", Object)
], Payment.prototype, "planSnapshot", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'expected_amount',
        type: 'numeric',
        precision: 12,
        scale: 2,
    }),
    __metadata("design:type", String)
], Payment.prototype, "expectedAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 10, default: 'ETB' }),
    __metadata("design:type", String)
], Payment.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'institution_key', type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], Payment.prototype, "institutionKey", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'transaction_reference',
        type: 'varchar',
        length: 64,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Payment.prototype, "transactionReference", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'normalized_reference',
        type: 'varchar',
        length: 64,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Payment.prototype, "normalizedReference", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'receipt_storage_key',
        type: 'varchar',
        length: 500,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Payment.prototype, "receiptStorageKey", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'receipt_mime_type',
        type: 'varchar',
        length: 100,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Payment.prototype, "receiptMimeType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'receipt_size_bytes', type: 'bigint', nullable: true }),
    __metadata("design:type", Object)
], Payment.prototype, "receiptSizeBytes", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'receipt_sha256',
        type: 'varchar',
        length: 64,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Payment.prototype, "receiptSha256", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: payment_enums_1.PaymentStatus,
        enumName: 'payment_status_enum',
        default: payment_enums_1.PaymentStatus.PENDING,
    }),
    __metadata("design:type", String)
], Payment.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], Payment.prototype, "flags", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'idempotency_key',
        type: 'varchar',
        length: 128,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Payment.prototype, "idempotencyKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'subscription_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], Payment.prototype, "subscriptionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => subscription_entity_1.Subscription, { onDelete: 'RESTRICT', nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'subscription_id' }),
    __metadata("design:type", Object)
], Payment.prototype, "subscription", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'submitted_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Payment.prototype, "submittedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'decided_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], Payment.prototype, "decidedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => payment_verification_entity_1.PaymentVerification, (v) => v.payment),
    __metadata("design:type", Object)
], Payment.prototype, "verification", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => payment_event_entity_1.PaymentEvent, (e) => e.payment),
    __metadata("design:type", Array)
], Payment.prototype, "events", void 0);
exports.Payment = Payment = __decorate([
    (0, typeorm_1.Entity)('payments'),
    (0, typeorm_1.Index)('idx_payments_student_submitted', ['studentId', 'submittedAt']),
    (0, typeorm_1.Index)('idx_payments_status_submitted', ['status', 'submittedAt']),
    (0, typeorm_1.Index)('idx_payments_receipt_sha256', ['receiptSha256'], {
        where: '"receipt_sha256" IS NOT NULL',
    }),
    (0, typeorm_1.Index)('uq_payments_institution_ref_active', ['institutionKey', 'normalizedReference'], {
        unique: true,
        where: '"status" IN (\'PENDING\', \'APPROVED\') AND "normalized_reference" IS NOT NULL',
    }),
    (0, typeorm_1.Index)('uq_payments_one_pending_per_student', ['studentId'], {
        unique: true,
        where: '"status" = \'PENDING\'',
    }),
    (0, typeorm_1.Index)('uq_payments_student_idempotency', ['studentId', 'idempotencyKey'], {
        unique: true,
        where: '"idempotency_key" IS NOT NULL',
    })
], Payment);
//# sourceMappingURL=payment.entity.js.map