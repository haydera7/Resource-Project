import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { ExaminationAccess } from '../../examinations/entities/examination-access.entity';
import { Plan } from '../../plans/entities/plan.entity';
import {
  ALL_PLAN_LIMIT_TYPES,
  PlanLimitType,
} from '../../plans/enums/plan-limit-type.enum';
import { ResourceAccess } from '../../resources/entities/resource-access.entity';
import { FileKind } from '../../resources/enums/resource.enums';
import { User } from '../../users/entities/user.entity';
import {
  StudentPlanDto,
  StudentSubscriptionDto,
  SubscriptionUsageItemDto,
} from '../dto/subscriptions.dto';
import { Subscription } from '../entities/subscription.entity';
import { SubscriptionStatus } from '../enums/subscription-status.enum';
import {
  SUBSCRIPTION_ACTIVATED_EVENT,
  SubscriptionActivatedEvent,
} from '../events/subscription.events';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly eventEmitter: EventEmitter2,
    @InjectRepository(Plan)
    private readonly plansRepository: Repository<Plan>,
    @InjectRepository(Subscription)
    private readonly subscriptionsRepository: Repository<Subscription>,
  ) {}

  async getEffectiveSubscription(
    studentId: string,
    now = new Date(),
    manager?: EntityManager,
  ): Promise<Subscription> {
    const repo = manager
      ? manager.getRepository(Subscription)
      : this.subscriptionsRepository;

    const activePaid = await repo
      .createQueryBuilder('sub')
      .innerJoinAndSelect('sub.plan', 'plan')
      .leftJoinAndSelect('plan.limits', 'limit')
      .where('sub.studentId = :studentId', { studentId })
      .andWhere('sub.status = :status', { status: SubscriptionStatus.ACTIVE })
      .andWhere('plan.isDefault = false')
      .andWhere('sub.expiresAt > :now', { now })
      .orderBy('sub.createdAt', 'DESC')
      .getOne();

    if (activePaid) {
      return activePaid;
    }

    return this.ensureFreeSubscription(studentId, manager);
  }

  async ensureFreeSubscription(
    studentId: string,
    manager?: EntityManager,
  ): Promise<Subscription> {
    const run = async (em: EntityManager): Promise<Subscription> => {
      await em
        .createQueryBuilder(User, 'u')
        .setLock('pessimistic_write')
        .where('u.id = :studentId', { studentId })
        .getOne();

      const defaultPlan = await em.findOne(Plan, {
        where: { isDefault: true },
        relations: { limits: true },
      });
      if (!defaultPlan) {
        throw new NotFoundException('Default Free Plan is not configured');
      }

      const existing = await em.findOne(Subscription, {
        where: {
          studentId,
          planId: defaultPlan.id,
          status: SubscriptionStatus.ACTIVE,
        },
        relations: { plan: { limits: true } },
      });
      if (existing) {
        return existing;
      }

      const created = em.create(Subscription, {
        studentId,
        planId: defaultPlan.id,
        status: SubscriptionStatus.ACTIVE,
        startsAt: new Date(),
        expiresAt: null,
      });
      const saved = await em.save(Subscription, created);
      saved.plan = defaultPlan;
      return saved;
    };

    if (manager) {
      return run(manager);
    }
    return this.dataSource.transaction(run);
  }

  async assertCanPurchase(
    studentId: string,
    planId: string,
    now = new Date(),
    manager?: EntityManager,
    options?: { allowInactivePlan?: boolean },
  ): Promise<Plan> {
    const em = manager ?? this.dataSource.manager;
    const plan = await em.findOne(Plan, { where: { id: planId } });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }
    if (!options?.allowInactivePlan && !plan.isActive) {
      throw new BadRequestException('Selected plan is not active');
    }
    if (plan.isDefault) {
      throw new BadRequestException(
        'The default Free Plan cannot be purchased',
      );
    }

    const activePaid = await em
      .getRepository(Subscription)
      .createQueryBuilder('sub')
      .innerJoin('sub.plan', 'plan')
      .where('sub.studentId = :studentId', { studentId })
      .andWhere('sub.status = :status', { status: SubscriptionStatus.ACTIVE })
      .andWhere('plan.isDefault = false')
      .andWhere('sub.expiresAt > :now', { now })
      .getOne();

    if (activePaid) {
      throw new ConflictException(
        'You already have an active paid subscription',
      );
    }

    return plan;
  }

  async activate(
    input: {
      studentId: string;
      planId: string;
      durationDays?: number;
      allowInactivePlan?: boolean;
    },
    externalManager?: EntityManager,
  ): Promise<Subscription> {
    const execute = async (em: EntityManager): Promise<Subscription> => {
      await em
        .createQueryBuilder(User, 'u')
        .setLock('pessimistic_write')
        .where('u.id = :studentId', { studentId: input.studentId })
        .getOneOrFail();

      const now = new Date();
      const plan = await this.assertCanPurchase(
        input.studentId,
        input.planId,
        now,
        em,
        { allowInactivePlan: input.allowInactivePlan },
      );

      const effectiveDurationDays = input.durationDays ?? plan.durationDays;
      if (!effectiveDurationDays || effectiveDurationDays <= 0) {
        throw new BadRequestException(
          'Paid plan must have a positive durationDays',
        );
      }

      const expiresAt = new Date(
        now.getTime() + effectiveDurationDays * 24 * 60 * 60 * 1000,
      );

      const sub = em.create(Subscription, {
        studentId: input.studentId,
        planId: plan.id,
        status: SubscriptionStatus.ACTIVE,
        startsAt: now,
        expiresAt,
      });
      const saved = await em.save(Subscription, sub);
      saved.plan = plan;
      return saved;
    };

    const saved = externalManager
      ? await execute(externalManager)
      : await this.dataSource.transaction(execute);

    this.eventEmitter.emit(
      SUBSCRIPTION_ACTIVATED_EVENT,
      new SubscriptionActivatedEvent(
        saved.id,
        saved.studentId,
        saved.planId,
        saved.startsAt,
        saved.expiresAt,
      ),
    );

    return saved;
  }

  async listStudentPlans(): Promise<StudentPlanDto[]> {
    const plans = await this.plansRepository.find({
      where: { isActive: true, isDefault: false },
      relations: { limits: true },
      order: { price: 'ASC', createdAt: 'ASC' },
    });

    return plans.map((plan) => ({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      price: Number(plan.price),
      currency: plan.currency,
      durationDays: plan.durationDays,
      isDefault: plan.isDefault,
      limits: [...(plan.limits ?? [])]
        .sort((a, b) => a.limitType.localeCompare(b.limitType))
        .map((l) => ({
          limitType: l.limitType,
          canAccess: l.canAccess,
          maxItems: l.maxItems,
        })),
    }));
  }

  async getStudentSubscriptionView(
    studentId: string,
  ): Promise<StudentSubscriptionDto> {
    const now = new Date();
    const sub = await this.getEffectiveSubscription(studentId, now);
    const usageMap = await this.getUsageMap(sub.id);

    const limitMap = new Map(
      (sub.plan.limits ?? []).map((l) => [l.limitType, l]),
    );

    const usage: SubscriptionUsageItemDto[] = ALL_PLAN_LIMIT_TYPES.map(
      (limitType) => {
        const limit = limitMap.get(limitType);
        return {
          limitType,
          canAccess: limit?.canAccess ?? false,
          maxItems: limit?.maxItems ?? null,
          used: usageMap.get(limitType) ?? 0,
        };
      },
    );

    const isFreePlan = sub.plan.isDefault;
    const daysRemaining =
      sub.expiresAt !== null
        ? Math.max(
            0,
            Math.ceil(
              (sub.expiresAt.getTime() - now.getTime()) / (24 * 60 * 60 * 1000),
            ),
          )
        : null;

    return {
      id: sub.id,
      planId: sub.planId,
      planName: sub.plan.name,
      isFreePlan,
      status: sub.status,
      startsAt: sub.startsAt,
      expiresAt: sub.expiresAt,
      daysRemaining,
      canPurchase: isFreePlan,
      usage,
    };
  }

  private async getUsageMap(
    subscriptionId: string,
  ): Promise<Map<PlanLimitType, number>> {
    const map = new Map<PlanLimitType, number>();

    const examCount = await this.dataSource.manager.count(ExaminationAccess, {
      where: { subscriptionId },
    });
    map.set(PlanLimitType.EXAMINATION, examCount);

    const videoRow = await this.dataSource.manager
      .createQueryBuilder(ResourceAccess, 'ra')
      .innerJoin('ra.resource', 'res')
      .select('COUNT(*)::int', 'count')
      .where('ra.subscriptionId = :subscriptionId', { subscriptionId })
      .andWhere('res.fileKind = :videoKind', { videoKind: FileKind.VIDEO })
      .getRawOne<{ count: number }>();
    map.set(PlanLimitType.VIDEO, Number(videoRow?.count ?? 0));

    const resourceRows = await this.dataSource.manager
      .createQueryBuilder(ResourceAccess, 'ra')
      .innerJoin('ra.resource', 'res')
      .innerJoin('res.category', 'cat')
      .select(
        `COALESCE(cat.plan_limit_type, '${PlanLimitType.OTHER}')`,
        'limitType',
      )
      .addSelect('COUNT(*)::int', 'count')
      .where('ra.subscriptionId = :subscriptionId', { subscriptionId })
      .andWhere('res.fileKind != :videoKind', { videoKind: FileKind.VIDEO })
      .groupBy(`COALESCE(cat.plan_limit_type, '${PlanLimitType.OTHER}')`)
      .getRawMany<{ limitType: PlanLimitType; count: number }>();

    for (const row of resourceRows) {
      map.set(row.limitType, Number(row.count));
    }

    return map;
  }
}
