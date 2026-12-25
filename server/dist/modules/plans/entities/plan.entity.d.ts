import { BaseEntity } from '../../../common/entities/base.entity';
import { PlanLimit } from './plan-limit.entity';
export declare class Plan extends BaseEntity {
    name: string;
    description: string | null;
    price: string;
    currency: string;
    durationDays: number | null;
    isActive: boolean;
    isDefault: boolean;
    limits: PlanLimit[];
}
