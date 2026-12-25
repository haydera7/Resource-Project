export declare const PAYMENT_SUBMITTED_EVENT = "payment.submitted";
export declare const PAYMENT_APPROVED_EVENT = "payment.approved";
export declare const PAYMENT_REJECTED_EVENT = "payment.rejected";
export declare class PaymentSubmittedEvent {
    readonly paymentId: string;
    readonly studentId: string;
    readonly planId: string;
    constructor(paymentId: string, studentId: string, planId: string);
}
export declare class PaymentApprovedEvent {
    readonly paymentId: string;
    readonly studentId: string;
    readonly planId: string;
    readonly subscriptionId: string;
    constructor(paymentId: string, studentId: string, planId: string, subscriptionId: string);
}
export declare class PaymentRejectedEvent {
    readonly paymentId: string;
    readonly studentId: string;
    readonly reason: string;
    constructor(paymentId: string, studentId: string, reason: string);
}
