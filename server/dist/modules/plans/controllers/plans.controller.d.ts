import { CreatePlanDto, ListPlansQueryDto, ReplacePlanLimitsDto, UpdatePlanDto } from '../dto/plans.dto';
import { PlansService } from '../services/plans.service';
export declare class PlansController {
    private readonly plansService;
    constructor(plansService: PlansService);
    create(dto: CreatePlanDto): Promise<import("../dto/plans.dto").PlanResponse>;
    findAll(query: ListPlansQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../dto/plans.dto").PlanResponse>>;
    findOne(id: string): Promise<import("../dto/plans.dto").PlanResponse>;
    update(id: string, dto: UpdatePlanDto): Promise<import("../dto/plans.dto").PlanResponse>;
    replaceLimits(id: string, dto: ReplacePlanLimitsDto): Promise<import("../dto/plans.dto").PlanResponse>;
    activate(id: string): Promise<import("../dto/plans.dto").PlanResponse>;
    deactivate(id: string): Promise<import("../dto/plans.dto").PlanResponse>;
    makeDefault(id: string): Promise<import("../dto/plans.dto").PlanResponse>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
