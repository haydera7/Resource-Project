import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { PlanLimitType } from '../../plans/enums/plan-limit-type.enum';
export declare class CreateCategoryDto {
    name: string;
}
export declare class UpdateCategoryDto {
    name?: string;
    isActive?: boolean;
    planLimitType?: PlanLimitType | null;
}
export declare class ListCategoriesQueryDto extends PaginationQueryDto {
    search?: string;
}
