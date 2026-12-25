import { Logger } from '@nestjs/common';
import { PlanLimit } from '../../modules/plans/entities/plan-limit.entity';
import { Plan } from '../../modules/plans/entities/plan.entity';
import {
  ALL_PLAN_LIMIT_TYPES,
  PlanLimitType,
} from '../../modules/plans/enums/plan-limit-type.enum';
import { Category } from '../../modules/resources/entities/category.entity';
import { Subscription } from '../../modules/subscriptions/entities/subscription.entity';
import { SubscriptionStatus } from '../../modules/subscriptions/enums/subscription-status.enum';
import { User } from '../../modules/users/entities/user.entity';
import { Role } from '../../common/constants/roles.enum';
import dataSource from '../data-source';

const FREE_PLAN_LIMITS: Record<
  PlanLimitType,
  { canAccess: boolean; maxItems: number | null }
> = {
  [PlanLimitType.EXAMINATION]: { canAccess: true, maxItems: 3 },
  [PlanLimitType.LECTURE_NOTES]: { canAccess: true, maxItems: 3 },
  [PlanLimitType.PROJECT]: { canAccess: true, maxItems: 2 },
  [PlanLimitType.ASSIGNMENT]: { canAccess: true, maxItems: 2 },
  [PlanLimitType.PRESENTATION]: { canAccess: true, maxItems: 2 },
  [PlanLimitType.OTHER]: { canAccess: true, maxItems: 2 },
  [PlanLimitType.VIDEO]: { canAccess: false, maxItems: null },
};

const CATEGORY_LIMIT_MAP: Record<string, PlanLimitType> = {
  'lecture notes': PlanLimitType.LECTURE_NOTES,
  projects: PlanLimitType.PROJECT,
  assignments: PlanLimitType.ASSIGNMENT,
  presentations: PlanLimitType.PRESENTATION,
  tutorials: PlanLimitType.OTHER,
  'reference materials': PlanLimitType.OTHER,
  other: PlanLimitType.OTHER,
  'previous examinations': PlanLimitType.OTHER,
};

async function seedPlans(): Promise<void> {
  const logger = new Logger('SeedPlans');
  const includeSample =
    process.argv.includes('--sample') ||
    process.env.SEED_SAMPLE_PLANS === 'true';

  await dataSource.initialize();

  try {
    const planRepo = dataSource.getRepository(Plan);
    const limitRepo = dataSource.getRepository(PlanLimit);
    const categoryRepo = dataSource.getRepository(Category);
    const userRepo = dataSource.getRepository(User);
    const subRepo = dataSource.getRepository(Subscription);

    // 1. Seed default Free Plan if missing
    let freePlan = await planRepo.findOne({ where: { isDefault: true } });
    if (!freePlan) {
      freePlan = await planRepo.save(
        planRepo.create({
          name: 'Free Plan',
          description:
            'Default lifetime starter plan assigned automatically to every student.',
          price: '0.00',
          currency: 'ETB',
          durationDays: null,
          isActive: true,
          isDefault: true,
        }),
      );
      logger.log('Created default Free Plan');
    }

    for (const limitType of ALL_PLAN_LIMIT_TYPES) {
      const existing = await limitRepo.findOne({
        where: { planId: freePlan.id, limitType },
      });
      if (!existing) {
        const cfg = FREE_PLAN_LIMITS[limitType];
        await limitRepo.save(
          limitRepo.create({
            planId: freePlan.id,
            limitType,
            canAccess: cfg.canAccess,
            maxItems: cfg.maxItems,
          }),
        );
      }
    }

    // 2. Ensure category planLimitType mappings
    const categories = await categoryRepo.find();
    for (const cat of categories) {
      const mapped = CATEGORY_LIMIT_MAP[cat.name.toLowerCase()];
      if (mapped && cat.planLimitType === null) {
        cat.planLimitType = mapped;
        await categoryRepo.save(cat);
      }
    }

    // 3. Backfill students with no active subscription
    const students = await userRepo.find({
      where: { role: Role.STUDENT },
    });
    for (const student of students) {
      if (student.deletedAt !== null) continue;
      const active = await subRepo.findOne({
        where: { studentId: student.id, status: SubscriptionStatus.ACTIVE },
      });
      if (!active) {
        await subRepo.save(
          subRepo.create({
            studentId: student.id,
            planId: freePlan.id,
            status: SubscriptionStatus.ACTIVE,
            startsAt: new Date(),
            expiresAt: null,
          }),
        );
      }
    }

    // 4. Optional sample paid plans for development
    if (includeSample) {
      const samples = [
        {
          name: 'Monthly Plan',
          description:
            'Unlimited access to all resources and exams for 30 days.',
          price: '150.00',
          durationDays: 30,
        },
        {
          name: 'Semester Plan',
          description:
            'Unlimited access to all resources and exams for a full 150-day semester.',
          price: '500.00',
          durationDays: 150,
        },
      ];

      for (const sample of samples) {
        let plan = await planRepo
          .createQueryBuilder('p')
          .where('LOWER(p.name) = LOWER(:name)', { name: sample.name })
          .getOne();

        if (!plan) {
          plan = await planRepo.save(
            planRepo.create({
              name: sample.name,
              description: sample.description,
              price: sample.price,
              currency: 'ETB',
              durationDays: sample.durationDays,
              isActive: true,
              isDefault: false,
            }),
          );
          for (const limitType of ALL_PLAN_LIMIT_TYPES) {
            await limitRepo.save(
              limitRepo.create({
                planId: plan.id,
                limitType,
                canAccess: true,
                maxItems: null,
              }),
            );
          }
          logger.log(`Seeded sample paid plan: ${sample.name}`);
        }
      }
    }

    logger.log('Plans & category mapping seed completed');
  } finally {
    await dataSource.destroy();
  }
}

seedPlans().catch((error: unknown) => {
  console.error('Failed to seed plans:', error);
  process.exit(1);
});
