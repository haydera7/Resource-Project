import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { SubscriptionStatus } from '../../subscriptions/enums/subscription-status.enum';
import {
  CreatePlanDto,
  ListPlansQueryDto,
  PlanLimitInputDto,
  PlanResponse,
  ReplacePlanLimitsDto,
  UpdatePlanDto,
} from '../dto/plans.dto';
import { PlanLimit } from '../entities/plan-limit.entity';
import { Plan } from '../entities/plan.entity';
import {
  ALL_PLAN_LIMIT_TYPES,
  PlanLimitType,
} from '../enums/plan-limit-type.enum';

@Injectable()
export class PlansService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Plan)
    private readonly plansRepository: Repository<Plan>,
    @InjectRepository(PlanLimit)
    private readonly planLimitsRepository: Repository<PlanLimit>,
    @InjectRepository(Subscription)
    private readonly subscriptionsRepository: Repository<Subscription>,
    private readonly deletionGuard: DeletionGuardService,
  ) {}

  async create(dto: CreatePlanDto): Promise<PlanResponse> {
    const name = dto.name.trim();
    await this.assertNameUnique(name);

    const planId = await this.dataSource.transaction(async (manager) => {
      const plan = manager.create(Plan, {
        name,
        description: dto.description?.trim() || null,
        price: dto.price.toFixed(2),
        currency: 'ETB',
        durationDays: dto.durationDays,
        isActive: true,
        isDefault: false,
      });
      const saved = await manager.save(Plan, plan);

      const inputMap = new Map<PlanLimitType, PlanLimitInputDto>();
      for (const item of dto.limits ?? []) {
        inputMap.set(item.limitType, item);
      }

      const limitRows = ALL_PLAN_LIMIT_TYPES.map((limitType) => {
        const input = inputMap.get(limitType);
        return manager.create(PlanLimit, {
          planId: saved.id,
          limitType,
          canAccess: input?.canAccess ?? false,
          maxItems: input?.canAccess ? (input.maxItems ?? null) : null,
        });
      });
      await manager.save(PlanLimit, limitRows);
      return saved.id;
    });

    return this.findOne(planId);
  }

  async findAll(
    query: ListPlansQueryDto,
  ): Promise<PaginatedResponse<PlanResponse>> {
    const qb = this.plansRepository
      .createQueryBuilder('plan')
      .leftJoinAndSelect('plan.limits', 'limit');

    if (query.isActive !== undefined) {
      qb.andWhere('plan.isActive = :isActive', { isActive: query.isActive });
    }

    qb.orderBy('plan.isDefault', 'DESC')
      .addOrderBy('plan.price', 'ASC')
      .addOrderBy('plan.createdAt', 'ASC')
      .skip(query.skip)
      .take(query.limit);

    const [plans, total] = await qb.getManyAndCount();
    const counts = await this.getActiveSubscriberCounts(plans.map((p) => p.id));

    return createPaginatedResponse(
      plans.map((p) => this.toResponse(p, counts.get(p.id) ?? 0)),
      total,
      query,
    );
  }

  async findOne(id: string): Promise<PlanResponse> {
    const plan = await this.plansRepository.findOne({
      where: { id },
      relations: { limits: true },
    });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    const counts = await this.getActiveSubscriberCounts([plan.id]);
    return this.toResponse(plan, counts.get(plan.id) ?? 0);
  }

  async update(id: string, dto: UpdatePlanDto): Promise<PlanResponse> {
    const plan = await this.plansRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    if (dto.name !== undefined) {
      const name = dto.name.trim();
      await this.assertNameUnique(name, id);
      plan.name = name;
    }

    if (dto.description !== undefined) {
      plan.description = dto.description?.trim() || null;
    }

    if (dto.price !== undefined) {
      if (plan.isDefault && dto.price !== 0) {
        throw new BadRequestException(
          'The default Free Plan must have a price of 0',
        );
      }
      plan.price = dto.price.toFixed(2);
    }

    if (dto.durationDays !== undefined) {
      if (plan.isDefault && dto.durationDays !== null) {
        throw new BadRequestException(
          'The default Free Plan is a lifetime plan and cannot have a duration',
        );
      }
      if (!plan.isDefault && dto.durationDays === null) {
        throw new BadRequestException(
          'Non-default plans must have a positive durationDays',
        );
      }
      plan.durationDays = dto.durationDays;
    }

    await this.plansRepository.save(plan);
    return this.findOne(id);
  }

  async replaceLimits(
    id: string,
    dto: ReplacePlanLimitsDto,
  ): Promise<PlanResponse> {
    const plan = await this.plansRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    const inputMap = new Map<PlanLimitType, PlanLimitInputDto>();
    for (const item of dto.limits) {
      inputMap.set(item.limitType, item);
    }

    await this.dataSource.transaction(async (manager) => {
      for (const limitType of ALL_PLAN_LIMIT_TYPES) {
        const input = inputMap.get(limitType);
        const canAccess = input?.canAccess ?? false;
        const maxItems = canAccess ? (input?.maxItems ?? null) : null;

        await manager
          .createQueryBuilder()
          .insert()
          .into(PlanLimit)
          .values({
            planId: id,
            limitType,
            canAccess,
            maxItems,
          })
          .orUpdate(
            ['can_access', 'max_items', 'updated_at'],
            ['plan_id', 'limit_type'],
          )
          .execute();
      }
    });

    return this.findOne(id);
  }

  async setActive(id: string, isActive: boolean): Promise<PlanResponse> {
    const plan = await this.plansRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    if (!isActive && plan.isDefault) {
      throw new ConflictException(
        'The default Free Plan cannot be deactivated',
      );
    }

    plan.isActive = isActive;
    await this.plansRepository.save(plan);
    return this.findOne(id);
  }

  async makeDefault(id: string): Promise<PlanResponse> {
    await this.dataSource.transaction(async (manager) => {
      const target = await manager.findOne(Plan, { where: { id } });
      if (!target) {
        throw new NotFoundException('Plan not found');
      }
      if (!target.isActive) {
        throw new ConflictException(
          'An inactive plan cannot be set as the default Free Plan',
        );
      }
      if (Number(target.price) !== 0) {
        throw new ConflictException(
          'Only a plan with price 0 can be set as the default Free Plan',
        );
      }
      if (target.isDefault) {
        return;
      }

      const currentDefault = await manager.findOne(Plan, {
        where: { isDefault: true },
      });

      if (currentDefault) {
        await manager.update(
          Plan,
          { id: currentDefault.id },
          { isDefault: false },
        );
      }

      await manager.update(
        Plan,
        { id: target.id },
        { isDefault: true, durationDays: null },
      );

      if (currentDefault) {
        await manager
          .createQueryBuilder()
          .update(Subscription)
          .set({ planId: target.id, expiresAt: null })
          .where('plan_id = :oldPlanId', { oldPlanId: currentDefault.id })
          .andWhere('status = :status', { status: SubscriptionStatus.ACTIVE })
          .execute();
      }
    });

    return this.findOne(id);
  }

  async remove(id: string): Promise<{ message: string }> {
    const plan = await this.plansRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    if (plan.isDefault) {
      throw new ConflictException('The default Free Plan cannot be deleted');
    }

    try {
      await this.deletionGuard.assertCanDelete('plan', id);
    } catch (err) {
      if (err instanceof ConflictException) {
        throw new ConflictException(
          `${err.message} Deactivate the plan instead so existing subscriptions remain intact.`,
        );
      }
      throw err;
    }

    await this.plansRepository.delete({ id });
    return { message: 'Plan deleted successfully' };
  }

  private async assertNameUnique(
    name: string,
    excludeId?: string,
  ): Promise<void> {
    const qb = this.plansRepository
      .createQueryBuilder('plan')
      .where('LOWER(plan.name) = LOWER(:name)', { name });

    if (excludeId) {
      qb.andWhere('plan.id != :excludeId', { excludeId });
    }

    const existing = await qb.getOne();
    if (existing) {
      throw new ConflictException(`A plan named "${name}" already exists`);
    }
  }

  private async getActiveSubscriberCounts(
    planIds: string[],
  ): Promise<Map<string, number>> {
    const map = new Map<string, number>();
    if (planIds.length === 0) return map;

    const rows = await this.subscriptionsRepository
      .createQueryBuilder('sub')
      .select('sub.planId', 'planId')
      .addSelect('COUNT(*)::int', 'count')
      .where('sub.planId IN (:...planIds)', { planIds })
      .andWhere('sub.status = :status', { status: SubscriptionStatus.ACTIVE })
      .andWhere('(sub.expiresAt IS NULL OR sub.expiresAt > now())')
      .groupBy('sub.planId')
      .getRawMany<{ planId: string; count: number }>();

    for (const row of rows) {
      map.set(row.planId, Number(row.count));
    }
    return map;
  }

  private toResponse(plan: Plan, subscriberCount: number): PlanResponse {
    const limits = [...(plan.limits ?? [])].sort((a, b) =>
      a.limitType.localeCompare(b.limitType),
    );
    return {
      id: plan.id,
      name: plan.name,
      description: plan.description,
      price: Number(plan.price),
      currency: plan.currency,
      durationDays: plan.durationDays,
      isActive: plan.isActive,
      isDefault: plan.isDefault,
      subscriberCount,
      limits: limits.map((l) => ({
        id: l.id,
        limitType: l.limitType,
        canAccess: l.canAccess,
        maxItems: l.maxItems,
      })),
      createdAt: plan.createdAt,
      updatedAt: plan.updatedAt,
    };
  }
}
