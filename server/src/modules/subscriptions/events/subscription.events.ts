export const SUBSCRIPTION_ACTIVATED_EVENT = 'subscription.activated';
export const SUBSCRIPTION_EXPIRED_EVENT = 'subscription.expired';

export class SubscriptionActivatedEvent {
  constructor(
    public readonly subscriptionId: string,
    public readonly studentId: string,
    public readonly planId: string,
    public readonly startsAt: Date,
    public readonly expiresAt: Date | null,
  ) {}
}

export class SubscriptionExpiredEvent {
  constructor(
    public readonly subscriptionId: string,
    public readonly studentId: string,
    public readonly planId: string,
    public readonly expiredAt: Date,
  ) {}
}
