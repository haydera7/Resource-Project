export declare const SUBSCRIPTION_ACTIVATED_EVENT = "subscription.activated";
export declare const SUBSCRIPTION_EXPIRED_EVENT = "subscription.expired";
export declare class SubscriptionActivatedEvent {
    readonly subscriptionId: string;
    readonly studentId: string;
    readonly planId: string;
    readonly startsAt: Date;
    readonly expiresAt: Date | null;
    constructor(subscriptionId: string, studentId: string, planId: string, startsAt: Date, expiresAt: Date | null);
}
export declare class SubscriptionExpiredEvent {
    readonly subscriptionId: string;
    readonly studentId: string;
    readonly planId: string;
    readonly expiredAt: Date;
    constructor(subscriptionId: string, studentId: string, planId: string, expiredAt: Date);
}
