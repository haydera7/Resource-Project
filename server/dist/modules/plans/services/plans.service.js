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
exports.PlansService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const deletion_guard_service_1 = require("../../academic/deletion/deletion-guard.service");
const subscription_entity_1 = require("../../subscriptions/entities/subscription.entity");
const subscription_status_enum_1 = require("../../subscriptions/enums/subscription-status.enum");
const plan_limit_entity_1 = require("../entities/plan-limit.entity");
const plan_entity_1 = require("../entities/plan.entity");
const plan_limit_type_enum_1 = require("../enums/plan-limit-type.enum");
let PlansService = class PlansService {
    dataSource;
    plansRepository;
    planLimitsRepository;
    subscriptionsRepository;
    deletionGuard;
    constructor(dataSource, plansRepository, planLimitsRepository, subscriptionsRepository, deletionGuard) {
        this.dataSource = dataSource;
        this.plansRepository = plansRepository;
        this.planLimitsRepository = planLimitsRepository;
        this.subscriptionsRepository = subscriptionsRepository;
        this.deletionGuard = deletionGuard;
    }
    async create(dto) {
        const name = dto.name.trim();
        await this.assertNameUnique(name);
        const planId = await this.dataSource.transaction(async (manager) => {
            const plan = manager.create(plan_entity_1.Plan, {
                name,
                description: dto.description?.trim() || null,
                price: dto.price.toFixed(2),
                currency: 'ETB',
                durationDays: dto.durationDays,
                isActive: true,
                isDefault: false,
            });
            const saved = await manager.save(plan_entity_1.Plan, plan);
            const inputMap = new Map();
            for (const item of dto.limits ?? []) {
                inputMap.set(item.limitType, item);
            }
            const limitRows = plan_limit_type_enum_1.ALL_PLAN_LIMIT_TYPES.map((limitType) => {
                const input = inputMap.get(limitType);
                return manager.create(plan_limit_entity_1.PlanLimit, {
                    planId: saved.id,
                    limitType,
                    canAccess: input?.canAccess ?? false,
                    maxItems: input?.canAccess ? (input.maxItems ?? null) : null,
                });
            });
            await manager.save(plan_limit_entity_1.PlanLimit, limitRows);
            return saved.id;
        });
        return this.findOne(planId);
    }
    async findAll(query) {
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
        return (0, pagination_helper_1.createPaginatedResponse)(plans.map((p) => this.toResponse(p, counts.get(p.id) ?? 0)), total, query);
    }
    async findOne(id) {
        const plan = await this.plansRepository.findOne({
            where: { id },
            relations: { limits: true },
        });
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
        }
        const counts = await this.getActiveSubscriberCounts([plan.id]);
        return this.toResponse(plan, counts.get(plan.id) ?? 0);
    }
    async update(id, dto) {
        const plan = await this.plansRepository.findOne({ where: { id } });
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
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
                throw new common_1.BadRequestException('The default Free Plan must have a price of 0');
            }
            plan.price = dto.price.toFixed(2);
        }
        if (dto.durationDays !== undefined) {
            if (plan.isDefault && dto.durationDays !== null) {
                throw new common_1.BadRequestException('The default Free Plan is a lifetime plan and cannot have a duration');
            }
            if (!plan.isDefault && dto.durationDays === null) {
                throw new common_1.BadRequestException('Non-default plans must have a positive durationDays');
            }
            plan.durationDays = dto.durationDays;
        }
        await this.plansRepository.save(plan);
        return this.findOne(id);
    }
    async replaceLimits(id, dto) {
        const plan = await this.plansRepository.findOne({ where: { id } });
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
        }
        const inputMap = new Map();
        for (const item of dto.limits) {
            inputMap.set(item.limitType, item);
        }
        await this.dataSource.transaction(async (manager) => {
            for (const limitType of plan_limit_type_enum_1.ALL_PLAN_LIMIT_TYPES) {
                const input = inputMap.get(limitType);
                const canAccess = input?.canAccess ?? false;
                const maxItems = canAccess ? (input?.maxItems ?? null) : null;
                await manager
                    .createQueryBuilder()
                    .insert()
                    .into(plan_limit_entity_1.PlanLimit)
                    .values({
                    planId: id,
                    limitType,
                    canAccess,
                    maxItems,
                })
                    .orUpdate(['can_access', 'max_items', 'updated_at'], ['plan_id', 'limit_type'])
                    .execute();
            }
        });
        return this.findOne(id);
    }
    async setActive(id, isActive) {
        const plan = await this.plansRepository.findOne({ where: { id } });
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
        }
        if (!isActive && plan.isDefault) {
            throw new common_1.ConflictException('The default Free Plan cannot be deactivated');
        }
        plan.isActive = isActive;
        await this.plansRepository.save(plan);
        return this.findOne(id);
    }
    async makeDefault(id) {
        await this.dataSource.transaction(async (manager) => {
            const target = await manager.findOne(plan_entity_1.Plan, { where: { id } });
            if (!target) {
                throw new common_1.NotFoundException('Plan not found');
            }
            if (!target.isActive) {
                throw new common_1.ConflictException('An inactive plan cannot be set as the default Free Plan');
            }
            if (Number(target.price) !== 0) {
                throw new common_1.ConflictException('Only a plan with price 0 can be set as the default Free Plan');
            }
            if (target.isDefault) {
                return;
            }
            const currentDefault = await manager.findOne(plan_entity_1.Plan, {
                where: { isDefault: true },
            });
            if (currentDefault) {
                await manager.update(plan_entity_1.Plan, { id: currentDefault.id }, { isDefault: false });
            }
            await manager.update(plan_entity_1.Plan, { id: target.id }, { isDefault: true, durationDays: null });
            if (currentDefault) {
                await manager
                    .createQueryBuilder()
                    .update(subscription_entity_1.Subscription)
                    .set({ planId: target.id, expiresAt: null })
                    .where('plan_id = :oldPlanId', { oldPlanId: currentDefault.id })
                    .andWhere('status = :status', { status: subscription_status_enum_1.SubscriptionStatus.ACTIVE })
                    .execute();
            }
        });
        return this.findOne(id);
    }
    async remove(id) {
        const plan = await this.plansRepository.findOne({ where: { id } });
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
        }
        if (plan.isDefault) {
            throw new common_1.ConflictException('The default Free Plan cannot be deleted');
        }
        try {
            await this.deletionGuard.assertCanDelete('plan', id);
        }
        catch (err) {
            if (err instanceof common_1.ConflictException) {
                throw new common_1.ConflictException(`${err.message} Deactivate the plan instead so existing subscriptions remain intact.`);
            }
            throw err;
        }
        await this.plansRepository.delete({ id });
        return { message: 'Plan deleted successfully' };
    }
    async assertNameUnique(name, excludeId) {
        const qb = this.plansRepository
            .createQueryBuilder('plan')
            .where('LOWER(plan.name) = LOWER(:name)', { name });
        if (excludeId) {
            qb.andWhere('plan.id != :excludeId', { excludeId });
        }
        const existing = await qb.getOne();
        if (existing) {
            throw new common_1.ConflictException(`A plan named "${name}" already exists`);
        }
    }
    async getActiveSubscriberCounts(planIds) {
        const map = new Map();
        if (planIds.length === 0)
            return map;
        const rows = await this.subscriptionsRepository
            .createQueryBuilder('sub')
            .select('sub.planId', 'planId')
            .addSelect('COUNT(*)::int', 'count')
            .where('sub.planId IN (:...planIds)', { planIds })
            .andWhere('sub.status = :status', { status: subscription_status_enum_1.SubscriptionStatus.ACTIVE })
            .andWhere('(sub.expiresAt IS NULL OR sub.expiresAt > now())')
            .groupBy('sub.planId')
            .getRawMany();
        for (const row of rows) {
            map.set(row.planId, Number(row.count));
        }
        return map;
    }
    toResponse(plan, subscriberCount) {
        const limits = [...(plan.limits ?? [])].sort((a, b) => a.limitType.localeCompare(b.limitType));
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
};
exports.PlansService = PlansService;
exports.PlansService = PlansService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(plan_entity_1.Plan)),
    __param(2, (0, typeorm_1.InjectRepository)(plan_limit_entity_1.PlanLimit)),
    __param(3, (0, typeorm_1.InjectRepository)(subscription_entity_1.Subscription)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        deletion_guard_service_1.DeletionGuardService])
], PlansService);
//# sourceMappingURL=plans.service.js.map