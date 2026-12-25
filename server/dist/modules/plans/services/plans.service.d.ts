import { DataSource, Repository } from 'typeorm';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { CreatePlanDto, ListPlansQueryDto, PlanResponse, ReplacePlanLimitsDto, UpdatePlanDto } from '../dto/plans.dto';
import { PlanLimit } from '../entities/plan-limit.entity';
import { Plan } from '../entities/plan.entity';
export declare class PlansService {
    private readonly dataSource;
    private readonly plansRepository;
    private readonly planLimitsRepository;
    private readonly subscriptionsRepository;
    private readonly deletionGuard;
    constructor(dataSource: DataSource, plansRepository: Repository<Plan>, planLimitsRepository: Repository<PlanLimit>, subscriptionsRepository: Repository<Subscription>, deletionGuard: DeletionGuardService);
    create(dto: CreatePlanDto): Promise<PlanResponse>;
    findAll(query: ListPlansQueryDto): Promise<PaginatedResponse<PlanResponse>>;
    findOne(id: string): Promise<PlanResponse>;
    update(id: string, dto: UpdatePlanDto): Promise<PlanResponse>;
    replaceLimits(id: string, dto: ReplacePlanLimitsDto): Promise<PlanResponse>;
    setActive(id: string, isActive: boolean): Promise<PlanResponse>;
    makeDefault(id: string): Promise<PlanResponse>;
    remove(id: string): Promise<{
        message: string;
    }>;
    private assertNameUnique;
    private getActiveSubscriberCounts;
    private toResponse;
}
