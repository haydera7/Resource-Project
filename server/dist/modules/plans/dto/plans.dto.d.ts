import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { PlanLimitType } from '../enums/plan-limit-type.enum';
export declare class PlanLimitInputDto {
    limitType: PlanLimitType;
    canAccess: boolean;
    maxItems?: number | null;
}
export declare class CreatePlanDto {
    name: string;
    description?: string;
    price: number;
    durationDays: number;
    limits?: PlanLimitInputDto[];
}
export declare class UpdatePlanDto {
    name?: string;
    description?: string | null;
    price?: number;
    durationDays?: number | null;
}
export declare class ReplacePlanLimitsDto {
    limits: PlanLimitInputDto[];
}
export declare class ListPlansQueryDto extends PaginationQueryDto {
    isActive?: boolean;
}
export interface PlanLimitResponse {
    id: string;
    limitType: PlanLimitType;
    canAccess: boolean;
    maxItems: number | null;
}
export interface PlanResponse {
    id: string;
    name: string;
    description: string | null;
    price: number;
    currency: string;
    durationDays: number | null;
    isActive: boolean;
    isDefault: boolean;
    subscriberCount: number;
    limits: PlanLimitResponse[];
    createdAt: Date;
    updatedAt: Date;
}
