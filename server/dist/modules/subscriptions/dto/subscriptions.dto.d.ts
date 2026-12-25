import { PlanLimitType } from '../../plans/enums/plan-limit-type.enum';
import { SubscriptionStatus } from '../enums/subscription-status.enum';
export interface StudentPlanLimitDto {
    limitType: PlanLimitType;
    canAccess: boolean;
    maxItems: number | null;
}
export interface StudentPlanDto {
    id: string;
    name: string;
    description: string | null;
    price: number;
    currency: string;
    durationDays: number | null;
    isDefault: boolean;
    limits: StudentPlanLimitDto[];
}
export interface SubscriptionUsageItemDto {
    limitType: PlanLimitType;
    canAccess: boolean;
    maxItems: number | null;
    used: number;
}
export interface StudentSubscriptionDto {
    id: string;
    planId: string;
    planName: string;
    isFreePlan: boolean;
    status: SubscriptionStatus;
    startsAt: Date;
    expiresAt: Date | null;
    daysRemaining: number | null;
    canPurchase: boolean;
    usage: SubscriptionUsageItemDto[];
}
