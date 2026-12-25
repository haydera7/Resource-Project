"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionExpiredEvent = exports.SubscriptionActivatedEvent = exports.SUBSCRIPTION_EXPIRED_EVENT = exports.SUBSCRIPTION_ACTIVATED_EVENT = void 0;
exports.SUBSCRIPTION_ACTIVATED_EVENT = 'subscription.activated';
exports.SUBSCRIPTION_EXPIRED_EVENT = 'subscription.expired';
class SubscriptionActivatedEvent {
    subscriptionId;
    studentId;
    planId;
    startsAt;
    expiresAt;
    constructor(subscriptionId, studentId, planId, startsAt, expiresAt) {
        this.subscriptionId = subscriptionId;
        this.studentId = studentId;
        this.planId = planId;
        this.startsAt = startsAt;
        this.expiresAt = expiresAt;
    }
}
exports.SubscriptionActivatedEvent = SubscriptionActivatedEvent;
class SubscriptionExpiredEvent {
    subscriptionId;
    studentId;
    planId;
    expiredAt;
    constructor(subscriptionId, studentId, planId, expiredAt) {
        this.subscriptionId = subscriptionId;
        this.studentId = studentId;
        this.planId = planId;
        this.expiredAt = expiredAt;
    }
}
exports.SubscriptionExpiredEvent = SubscriptionExpiredEvent;
//# sourceMappingURL=subscription.events.js.map