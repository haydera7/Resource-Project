export const PAYMENT_SUBMITTED_EVENT = 'payment.submitted';
export const PAYMENT_APPROVED_EVENT = 'payment.approved';
export const PAYMENT_REJECTED_EVENT = 'payment.rejected';

export class PaymentSubmittedEvent {
  constructor(
    public readonly paymentId: string,
    public readonly studentId: string,
    public readonly planId: string,
  ) {}
}

export class PaymentApprovedEvent {
  constructor(
    public readonly paymentId: string,
    public readonly studentId: string,
    public readonly planId: string,
    public readonly subscriptionId: string,
  ) {}
}

export class PaymentRejectedEvent {
  constructor(
    public readonly paymentId: string,
    public readonly studentId: string,
    public readonly reason: string,
  ) {}
}
