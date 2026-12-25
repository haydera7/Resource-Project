"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const plan_limit_entity_1 = require("../../modules/plans/entities/plan-limit.entity");
const plan_entity_1 = require("../../modules/plans/entities/plan.entity");
const plan_limit_type_enum_1 = require("../../modules/plans/enums/plan-limit-type.enum");
const category_entity_1 = require("../../modules/resources/entities/category.entity");
const subscription_entity_1 = require("../../modules/subscriptions/entities/subscription.entity");
const subscription_status_enum_1 = require("../../modules/subscriptions/enums/subscription-status.enum");
const user_entity_1 = require("../../modules/users/entities/user.entity");
const roles_enum_1 = require("../../common/constants/roles.enum");
const data_source_1 = __importDefault(require("../data-source"));
const FREE_PLAN_LIMITS = {
    [plan_limit_type_enum_1.PlanLimitType.EXAMINATION]: { canAccess: true, maxItems: 3 },
    [plan_limit_type_enum_1.PlanLimitType.LECTURE_NOTES]: { canAccess: true, maxItems: 3 },
    [plan_limit_type_enum_1.PlanLimitType.PROJECT]: { canAccess: true, maxItems: 2 },
    [plan_limit_type_enum_1.PlanLimitType.ASSIGNMENT]: { canAccess: true, maxItems: 2 },
    [plan_limit_type_enum_1.PlanLimitType.PRESENTATION]: { canAccess: true, maxItems: 2 },
    [plan_limit_type_enum_1.PlanLimitType.OTHER]: { canAccess: true, maxItems: 2 },
    [plan_limit_type_enum_1.PlanLimitType.VIDEO]: { canAccess: false, maxItems: null },
};
const CATEGORY_LIMIT_MAP = {
    'lecture notes': plan_limit_type_enum_1.PlanLimitType.LECTURE_NOTES,
    projects: plan_limit_type_enum_1.PlanLimitType.PROJECT,
    assignments: plan_limit_type_enum_1.PlanLimitType.ASSIGNMENT,
    presentations: plan_limit_type_enum_1.PlanLimitType.PRESENTATION,
    tutorials: plan_limit_type_enum_1.PlanLimitType.OTHER,
    'reference materials': plan_limit_type_enum_1.PlanLimitType.OTHER,
    other: plan_limit_type_enum_1.PlanLimitType.OTHER,
    'previous examinations': plan_limit_type_enum_1.PlanLimitType.OTHER,
};
async function seedPlans() {
    const logger = new common_1.Logger('SeedPlans');
    const includeSample = process.argv.includes('--sample') ||
        process.env.SEED_SAMPLE_PLANS === 'true';
    await data_source_1.default.initialize();
    try {
        const planRepo = data_source_1.default.getRepository(plan_entity_1.Plan);
        const limitRepo = data_source_1.default.getRepository(plan_limit_entity_1.PlanLimit);
        const categoryRepo = data_source_1.default.getRepository(category_entity_1.Category);
        const userRepo = data_source_1.default.getRepository(user_entity_1.User);
        const subRepo = data_source_1.default.getRepository(subscription_entity_1.Subscription);
        let freePlan = await planRepo.findOne({ where: { isDefault: true } });
        if (!freePlan) {
            freePlan = await planRepo.save(planRepo.create({
                name: 'Free Plan',
                description: 'Default lifetime starter plan assigned automatically to every student.',
                price: '0.00',
                currency: 'ETB',
                durationDays: null,
                isActive: true,
                isDefault: true,
            }));
            logger.log('Created default Free Plan');
        }
        for (const limitType of plan_limit_type_enum_1.ALL_PLAN_LIMIT_TYPES) {
            const existing = await limitRepo.findOne({
                where: { planId: freePlan.id, limitType },
            });
            if (!existing) {
                const cfg = FREE_PLAN_LIMITS[limitType];
                await limitRepo.save(limitRepo.create({
                    planId: freePlan.id,
                    limitType,
                    canAccess: cfg.canAccess,
                    maxItems: cfg.maxItems,
                }));
            }
        }
        const categories = await categoryRepo.find();
        for (const cat of categories) {
            const mapped = CATEGORY_LIMIT_MAP[cat.name.toLowerCase()];
            if (mapped && cat.planLimitType === null) {
                cat.planLimitType = mapped;
                await categoryRepo.save(cat);
            }
        }
        const students = await userRepo.find({
            where: { role: roles_enum_1.Role.STUDENT },
        });
        for (const student of students) {
            if (student.deletedAt !== null)
                continue;
            const active = await subRepo.findOne({
                where: { studentId: student.id, status: subscription_status_enum_1.SubscriptionStatus.ACTIVE },
            });
            if (!active) {
                await subRepo.save(subRepo.create({
                    studentId: student.id,
                    planId: freePlan.id,
                    status: subscription_status_enum_1.SubscriptionStatus.ACTIVE,
                    startsAt: new Date(),
                    expiresAt: null,
                }));
            }
        }
        if (includeSample) {
            const samples = [
                {
                    name: 'Monthly Plan',
                    description: 'Unlimited access to all resources and exams for 30 days.',
                    price: '150.00',
                    durationDays: 30,
                },
                {
                    name: 'Semester Plan',
                    description: 'Unlimited access to all resources and exams for a full 150-day semester.',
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
                    plan = await planRepo.save(planRepo.create({
                        name: sample.name,
                        description: sample.description,
                        price: sample.price,
                        currency: 'ETB',
                        durationDays: sample.durationDays,
                        isActive: true,
                        isDefault: false,
                    }));
                    for (const limitType of plan_limit_type_enum_1.ALL_PLAN_LIMIT_TYPES) {
                        await limitRepo.save(limitRepo.create({
                            planId: plan.id,
                            limitType,
                            canAccess: true,
                            maxItems: null,
                        }));
                    }
                    logger.log(`Seeded sample paid plan: ${sample.name}`);
                }
            }
        }
        logger.log('Plans & category mapping seed completed');
    }
    finally {
        await data_source_1.default.destroy();
    }
}
seedPlans().catch((error) => {
    console.error('Failed to seed plans:', error);
    process.exit(1);
});
//# sourceMappingURL=seed-plans.js.map