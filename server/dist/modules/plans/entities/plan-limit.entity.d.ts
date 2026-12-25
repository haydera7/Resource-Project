import { BaseEntity } from '../../../common/entities/base.entity';
import { PlanLimitType } from '../enums/plan-limit-type.enum';
import { Plan } from './plan.entity';
export declare class PlanLimit extends BaseEntity {
    planId: string;
    plan: Plan;
    limitType: PlanLimitType;
    canAccess: boolean;
    maxItems: number | null;
}
