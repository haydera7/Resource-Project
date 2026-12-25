"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const examination_access_entity_1 = require("../../examinations/entities/examination-access.entity");
const plan_entity_1 = require("../../plans/entities/plan.entity");
const plan_limit_type_enum_1 = require("../../plans/enums/plan-limit-type.enum");
const resource_access_entity_1 = require("../../resources/entities/resource-access.entity");
const resource_enums_1 = require("../../resources/enums/resource.enums");
const user_entity_1 = require("../../users/entities/user.entity");
const subscription_entity_1 = require("../entities/subscription.entity");
const subscription_status_enum_1 = require("../enums/subscription-status.enum");
const subscription_events_1 = require("../events/subscription.events");
let SubscriptionsService = class SubscriptionsService {
    dataSource;
    eventEmitter;
    plansRepository;
    subscriptionsRepository;
    constructor(dataSource, eventEmitter, plansRepository, subscriptionsRepository) {
        this.dataSource = dataSource;
        this.eventEmitter = eventEmitter;
        this.plansRepository = plansRepository;
        this.subscriptionsRepository = subscriptionsRepository;
    }
    async getEffectiveSubscription(studentId, now = new Date(), manager) {
        const repo = manager
            ? manager.getRepository(subscription_entity_1.Subscription)
            : this.subscriptionsRepository;
        const activePaid = await repo
            .createQueryBuilder('sub')
            .innerJoinAndSelect('sub.plan', 'plan')
            .leftJoinAndSelect('plan.limits', 'limit')
            .where('sub.studentId = :studentId', { studentId })
            .andWhere('sub.status = :status', { status: subscription_status_enum_1.SubscriptionStatus.ACTIVE })
            .andWhere('plan.isDefault = false')
            .andWhere('sub.expiresAt > :now', { now })
            .orderBy('sub.createdAt', 'DESC')
            .getOne();
        if (activePaid) {
            return activePaid;
        }
        return this.ensureFreeSubscription(studentId, manager);
    }
    async ensureFreeSubscription(studentId, manager) {
        const run = async (em) => {
            await em
                .createQueryBuilder(user_entity_1.User, 'u')
                .setLock('pessimistic_write')
                .where('u.id = :studentId', { studentId })
                .getOne();
            const defaultPlan = await em.findOne(plan_entity_1.Plan, {
                where: { isDefault: true },
                relations: { limits: true },
            });
            if (!defaultPlan) {
                throw new common_1.NotFoundException('Default Free Plan is not configured');
            }
            const existing = await em.findOne(subscription_entity_1.Subscription, {
                where: {
                    studentId,
                    planId: defaultPlan.id,
                    status: subscription_status_enum_1.SubscriptionStatus.ACTIVE,
                },
                relations: { plan: { limits: true } },
            });
            if (existing) {
                return existing;
            }
            const created = em.create(subscription_entity_1.Subscription, {
                studentId,
                planId: defaultPlan.id,
                status: subscription_status_enum_1.SubscriptionStatus.ACTIVE,
                startsAt: new Date(),
                expiresAt: null,
            });
            const saved = await em.save(subscription_entity_1.Subscription, created);
            saved.plan = defaultPlan;
            return saved;
        };
        if (manager) {
            return run(manager);
        }
        return this.dataSource.transaction(run);
    }
    async assertCanPurchase(studentId, planId, now = new Date(), manager, options) {
        const em = manager ?? this.dataSource.manager;
        const plan = await em.findOne(plan_entity_1.Plan, { where: { id: planId } });
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
        }
        if (!options?.allowInactivePlan && !plan.isActive) {
            throw new common_1.BadRequestException('Selected plan is not active');
        }
        if (plan.isDefault) {
            throw new common_1.BadRequestException('The default Free Plan cannot be purchased');
        }
        const activePaid = await em
            .getRepository(subscription_entity_1.Subscription)
            .createQueryBuilder('sub')
            .innerJoin('sub.plan', 'plan')
            .where('sub.studentId = :studentId', { studentId })
            .andWhere('sub.status = :status', { status: subscription_status_enum_1.SubscriptionStatus.ACTIVE })
            .andWhere('plan.isDefault = false')
            .andWhere('sub.expiresAt > :now', { now })
            .getOne();
        if (activePaid) {
            throw new common_1.ConflictException('You already have an active paid subscription');
        }
        return plan;
    }
    async activate(input, externalManager) {
        const execute = async (em) => {
            await em
                .createQueryBuilder(user_entity_1.User, 'u')
                .setLock('pessimistic_write')
                .where('u.id = :studentId', { studentId: input.studentId })
                .getOneOrFail();
            const now = new Date();
            const plan = await this.assertCanPurchase(input.studentId, input.planId, now, em, { allowInactivePlan: input.allowInactivePlan });
            const effectiveDurationDays = input.durationDays ?? plan.durationDays;
            if (!effectiveDurationDays || effectiveDurationDays <= 0) {
                throw new common_1.BadRequestException('Paid plan must have a positive durationDays');
            }
            const expiresAt = new Date(now.getTime() + effectiveDurationDays * 24 * 60 * 60 * 1000);
            const sub = em.create(subscription_entity_1.Subscription, {
                studentId: input.studentId,
                planId: plan.id,
                status: subscription_status_enum_1.SubscriptionStatus.ACTIVE,
                startsAt: now,
                expiresAt,
            });
            const saved = await em.save(subscription_entity_1.Subscription, sub);
            saved.plan = plan;
            return saved;
        };
        const saved = externalManager
            ? await execute(externalManager)
            : await this.dataSource.transaction(execute);
        this.eventEmitter.emit(subscription_events_1.SUBSCRIPTION_ACTIVATED_EVENT, new subscription_events_1.SubscriptionActivatedEvent(saved.id, saved.studentId, saved.planId, saved.startsAt, saved.expiresAt));
        return saved;
    }
    async listStudentPlans() {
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
    async getStudentSubscriptionView(studentId) {
        const now = new Date();
        const sub = await this.getEffectiveSubscription(studentId, now);
        const usageMap = await this.getUsageMap(sub.id);
        const limitMap = new Map((sub.plan.limits ?? []).map((l) => [l.limitType, l]));
        const usage = plan_limit_type_enum_1.ALL_PLAN_LIMIT_TYPES.map((limitType) => {
            const limit = limitMap.get(limitType);
            return {
                limitType,
                canAccess: limit?.canAccess ?? false,
                maxItems: limit?.maxItems ?? null,
                used: usageMap.get(limitType) ?? 0,
            };
        });
        const isFreePlan = sub.plan.isDefault;
        const daysRemaining = sub.expiresAt !== null
            ? Math.max(0, Math.ceil((sub.expiresAt.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)))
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
    async getUsageMap(subscriptionId) {
        const map = new Map();
        const examCount = await this.dataSource.manager.count(examination_access_entity_1.ExaminationAccess, {
            where: { subscriptionId },
        });
        map.set(plan_limit_type_enum_1.PlanLimitType.EXAMINATION, examCount);
        const videoRow = await this.dataSource.manager
            .createQueryBuilder(resource_access_entity_1.ResourceAccess, 'ra')
            .innerJoin('ra.resource', 'res')
            .select('COUNT(*)::int', 'count')
            .where('ra.subscriptionId = :subscriptionId', { subscriptionId })
            .andWhere('res.fileKind = :videoKind', { videoKind: resource_enums_1.FileKind.VIDEO })
            .getRawOne();
        map.set(plan_limit_type_enum_1.PlanLimitType.VIDEO, Number(videoRow?.count ?? 0));
        const resourceRows = await this.dataSource.manager
            .createQueryBuilder(resource_access_entity_1.ResourceAccess, 'ra')
            .innerJoin('ra.resource', 'res')
            .innerJoin('res.category', 'cat')
            .select(`COALESCE(cat.plan_limit_type, '${plan_limit_type_enum_1.PlanLimitType.OTHER}')`, 'limitType')
            .addSelect('COUNT(*)::int', 'count')
            .where('ra.subscriptionId = :subscriptionId', { subscriptionId })
            .andWhere('res.fileKind != :videoKind', { videoKind: resource_enums_1.FileKind.VIDEO })
            .groupBy(`COALESCE(cat.plan_limit_type, '${plan_limit_type_enum_1.PlanLimitType.OTHER}')`)
            .getRawMany();
        for (const row of resourceRows) {
            map.set(row.limitType, Number(row.count));
        }
        return map;
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, typeorm_1.InjectRepository)(plan_entity_1.Plan)),
    __param(3, (0, typeorm_1.InjectRepository)(subscription_entity_1.Subscription)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        event_emitter_1.EventEmitter2,
        typeorm_2.Repository,
        typeorm_2.Repository])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map