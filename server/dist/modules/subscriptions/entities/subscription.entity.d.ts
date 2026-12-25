import { BaseEntity } from '../../../common/entities/base.entity';
import { Plan } from '../../plans/entities/plan.entity';
import { User } from '../../users/entities/user.entity';
import { SubscriptionStatus } from '../enums/subscription-status.enum';
export declare class Subscription extends BaseEntity {
    studentId: string;
    student: User;
    planId: string;
    plan: Plan;
    status: SubscriptionStatus;
    startsAt: Date;
    expiresAt: Date | null;
}
