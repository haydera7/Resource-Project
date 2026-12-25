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
exports.PaymentEvent = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const payment_enums_1 = require("../enums/payment.enums");
const payment_entity_1 = require("./payment.entity");
let PaymentEvent = class PaymentEvent {
    id;
    paymentId;
    payment;
    fromStatus;
    toStatus;
    actorId;
    actor;
    note;
    createdAt;
};
exports.PaymentEvent = PaymentEvent;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PaymentEvent.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'payment_id', type: 'uuid' }),
    __metadata("design:type", String)
], PaymentEvent.prototype, "paymentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => payment_entity_1.Payment, (p) => p.events, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'payment_id' }),
    __metadata("design:type", payment_entity_1.Payment)
], PaymentEvent.prototype, "payment", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'from_status',
        type: 'enum',
        enum: payment_enums_1.PaymentStatus,
        enumName: 'payment_status_enum',
        nullable: true,
    }),
    __metadata("design:type", Object)
], PaymentEvent.prototype, "fromStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'to_status',
        type: 'enum',
        enum: payment_enums_1.PaymentStatus,
        enumName: 'payment_status_enum',
    }),
    __metadata("design:type", String)
], PaymentEvent.prototype, "toStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'actor_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], PaymentEvent.prototype, "actorId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'RESTRICT', nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'actor_id' }),
    __metadata("design:type", Object)
], PaymentEvent.prototype, "actor", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], PaymentEvent.prototype, "note", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PaymentEvent.prototype, "createdAt", void 0);
exports.PaymentEvent = PaymentEvent = __decorate([
    (0, typeorm_1.Entity)('payment_events'),
    (0, typeorm_1.Index)('idx_payment_events_payment_created', ['paymentId', 'createdAt'])
], PaymentEvent);
//# sourceMappingURL=payment-event.entity.js.map