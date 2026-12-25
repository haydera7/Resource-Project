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
var PaymentNotificationsListener_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentNotificationsListener = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const payment_events_1 = require("../../payments/events/payment.events");
const notification_enums_1 = require("../enums/notification.enums");
const notifications_service_1 = require("../services/notifications.service");
let PaymentNotificationsListener = PaymentNotificationsListener_1 = class PaymentNotificationsListener {
    notificationsService;
    logger = new common_1.Logger(PaymentNotificationsListener_1.name);
    constructor(notificationsService) {
        this.notificationsService = notificationsService;
    }
    async handlePaymentApproved(event) {
        try {
            await this.notificationsService.createForPaymentEvent(event.studentId, notification_enums_1.NotificationType.PAYMENT_APPROVED, event.paymentId);
            await this.notificationsService.processPendingBatch();
        }
        catch (error) {
            this.logger.error(`Failed to enqueue PAYMENT_APPROVED notification for payment ${event.paymentId}: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    async handlePaymentRejected(event) {
        try {
            await this.notificationsService.createForPaymentEvent(event.studentId, notification_enums_1.NotificationType.PAYMENT_REJECTED, event.paymentId);
            await this.notificationsService.processPendingBatch();
        }
        catch (error) {
            this.logger.error(`Failed to enqueue PAYMENT_REJECTED notification for payment ${event.paymentId}: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
};
exports.PaymentNotificationsListener = PaymentNotificationsListener;
__decorate([
    (0, event_emitter_1.OnEvent)(payment_events_1.PAYMENT_APPROVED_EVENT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [payment_events_1.PaymentApprovedEvent]),
    __metadata("design:returntype", Promise)
], PaymentNotificationsListener.prototype, "handlePaymentApproved", null);
__decorate([
    (0, event_emitter_1.OnEvent)(payment_events_1.PAYMENT_REJECTED_EVENT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [payment_events_1.PaymentRejectedEvent]),
    __metadata("design:returntype", Promise)
], PaymentNotificationsListener.prototype, "handlePaymentRejected", null);
exports.PaymentNotificationsListener = PaymentNotificationsListener = PaymentNotificationsListener_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [notifications_service_1.NotificationsService])
], PaymentNotificationsListener);
//# sourceMappingURL=payment-notifications.listener.js.map