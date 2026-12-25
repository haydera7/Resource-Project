import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Plan } from '../../plans/entities/plan.entity';
import { PlanLimitType } from '../../plans/enums/plan-limit-type.enum';
import { Category } from '../../resources/entities/category.entity';
import { FileKind } from '../../resources/enums/resource.enums';
import { Subscription } from '../entities/subscription.entity';
import { SubscriptionStatus } from '../enums/subscription-status.enum';
import { PlanAccessService } from './plan-access.service';
import { SubscriptionsService } from './subscriptions.service';

describe('SubscriptionsService & PlanAccessService (unit)', () => {
  it('resolves active paid subscription when expiresAt > now, and falls back to Free Plan at exact expiry boundary', async () => {
    const now = new Date('2026-06-01T12:00:00.000Z');
    const activePaidSub = {
      id: 'sub-paid',
      studentId: 'stu-1',
      planId: 'plan-paid',
      status: SubscriptionStatus.ACTIVE,
      startsAt: new Date('2026-05-01T12:00:00.000Z'),
      expiresAt: new Date('2026-06-01T12:00:01.000Z'),
    } as Subscription;

    const freeSub = {
      id: 'sub-free',
      studentId: 'stu-1',
      planId: 'plan-free',
      status: SubscriptionStatus.ACTIVE,
      startsAt: new Date('2026-01-01T00:00:00.000Z'),
      expiresAt: null,
    } as Subscription;

    let currentQueryResult: Subscription | null = activePaidSub;
    const qb = {
      innerJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getOne: jest.fn(() => Promise.resolve(currentQueryResult)),
    };

    const subscriptionsRepo = {
      createQueryBuilder: jest.fn(() => qb),
    } as unknown as Repository<Subscription>;

    const service = new SubscriptionsService(
      {} as DataSource,
      new EventEmitter2(),
      {} as Repository<Plan>,
      subscriptionsRepo,
    );

    const ensureSpy = jest
      .spyOn(service, 'ensureFreeSubscription')
      .mockResolvedValue(freeSub);

    const res1 = await service.getEffectiveSubscription('stu-1', now);
    expect(res1.id).toBe('sub-paid');
    expect(ensureSpy).not.toHaveBeenCalled();

    // At exact expiry boundary (expiresAt === now), query returns null -> falls back lazily to Free Plan
    currentQueryResult = null;
    const res2 = await service.getEffectiveSubscription('stu-1', now);
    expect(res2.id).toBe('sub-free');
    expect(ensureSpy).toHaveBeenCalledWith('stu-1', undefined);
  });

  it('creates missing Free Plan subscription lazily when student has none', async () => {
    const freePlan = {
      id: 'plan-free',
      isDefault: true,
      limits: [],
    } as unknown as Plan;

    const createdSub = {
      id: 'sub-created',
      studentId: 'stu-2',
      planId: 'plan-free',
      status: SubscriptionStatus.ACTIVE,
      expiresAt: null,
    } as Subscription;

    const mockManager = {
      createQueryBuilder: jest.fn(() => ({
        setLock: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue({ id: 'stu-2' }),
      })),
      findOne: jest
        .fn()
        .mockResolvedValueOnce(freePlan)
        .mockResolvedValueOnce(null),
      create: jest.fn(() => createdSub),
      save: jest.fn((_entity: unknown, obj: unknown) => Promise.resolve(obj)),
    } as unknown as EntityManager;

    const mockDataSource = {
      transaction: jest.fn(
        async (fn: (em: EntityManager) => Promise<unknown>) => fn(mockManager),
      ),
    } as unknown as DataSource;

    const service = new SubscriptionsService(
      mockDataSource,
      new EventEmitter2(),
      {} as Repository<Plan>,
      {} as Repository<Subscription>,
    );

    const sub = await service.ensureFreeSubscription('stu-2');
    expect(sub.id).toBe('sub-created');
    expect(sub.planId).toBe('plan-free');
  });

  it('maps VIDEO fileKind to VIDEO regardless of category, and null category mapping to OTHER', () => {
    const planAccess = new PlanAccessService(
      {} as DataSource,
      {} as SubscriptionsService,
      {} as Repository<Category>,
    );

    expect(
      planAccess.resolveResourceLimitType(
        { fileKind: FileKind.VIDEO, categoryId: 'cat-lecture' },
        { planLimitType: PlanLimitType.LECTURE_NOTES },
      ),
    ).toBe(PlanLimitType.VIDEO);

    expect(
      planAccess.resolveResourceLimitType(
        { fileKind: FileKind.DOCUMENT, categoryId: 'cat-custom' },
        { planLimitType: null },
      ),
    ).toBe(PlanLimitType.OTHER);

    expect(
      planAccess.resolveResourceLimitType(
        { fileKind: FileKind.DOCUMENT, categoryId: 'cat-lecture' },
        { planLimitType: PlanLimitType.LECTURE_NOTES },
      ),
    ).toBe(PlanLimitType.LECTURE_NOTES);
  });
});
