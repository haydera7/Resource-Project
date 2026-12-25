import { BaseEntity } from '../../../common/entities/base.entity';
import { PlanLimitType } from '../../plans/enums/plan-limit-type.enum';
export declare class Category extends BaseEntity {
    name: string;
    isActive: boolean;
    isSystem: boolean;
    planLimitType: PlanLimitType | null;
}
