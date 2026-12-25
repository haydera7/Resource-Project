"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentRejectedEvent = exports.PaymentApprovedEvent = exports.PaymentSubmittedEvent = exports.PAYMENT_REJECTED_EVENT = exports.PAYMENT_APPROVED_EVENT = exports.PAYMENT_SUBMITTED_EVENT = void 0;
exports.PAYMENT_SUBMITTED_EVENT = 'payment.submitted';
exports.PAYMENT_APPROVED_EVENT = 'payment.approved';
exports.PAYMENT_REJECTED_EVENT = 'payment.rejected';
class PaymentSubmittedEvent {
    paymentId;
    studentId;
    planId;
    constructor(paymentId, studentId, planId) {
        this.paymentId = paymentId;
        this.studentId = studentId;
        this.planId = planId;
    }
}
exports.PaymentSubmittedEvent = PaymentSubmittedEvent;
class PaymentApprovedEvent {
    paymentId;
    studentId;
    planId;
    subscriptionId;
    constructor(paymentId, studentId, planId, subscriptionId) {
        this.paymentId = paymentId;
        this.studentId = studentId;
        this.planId = planId;
        this.subscriptionId = subscriptionId;
    }
}
exports.PaymentApprovedEvent = PaymentApprovedEvent;
class PaymentRejectedEvent {
    paymentId;
    studentId;
    reason;
    constructor(paymentId, studentId, reason) {
        this.paymentId = paymentId;
        this.studentId = studentId;
        this.reason = reason;
    }
}
exports.PaymentRejectedEvent = PaymentRejectedEvent;
//# sourceMappingURL=payment.events.js.map