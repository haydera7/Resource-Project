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
exports.PlanAccessService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const examination_access_entity_1 = require("../../examinations/entities/examination-access.entity");
const plan_limit_entity_1 = require("../../plans/entities/plan-limit.entity");
const plan_limit_type_enum_1 = require("../../plans/enums/plan-limit-type.enum");
const category_entity_1 = require("../../resources/entities/category.entity");
const resource_access_entity_1 = require("../../resources/entities/resource-access.entity");
const resource_enums_1 = require("../../resources/enums/resource.enums");
const subscription_entity_1 = require("../entities/subscription.entity");
const subscriptions_service_1 = require("./subscriptions.service");
let PlanAccessService = class PlanAccessService {
    dataSource;
    subscriptionsService;
    categoriesRepository;
    constructor(dataSource, subscriptionsService, categoriesRepository) {
        this.dataSource = dataSource;
        this.subscriptionsService = subscriptionsService;
        this.categoriesRepository = categoriesRepository;
    }
    resolveResourceLimitType(resource, category) {
        if (resource.fileKind === resource_enums_1.FileKind.VIDEO) {
            return plan_limit_type_enum_1.PlanLimitType.VIDEO;
        }
        return category?.planLimitType ?? plan_limit_type_enum_1.PlanLimitType.OTHER;
    }
    resolveExaminationLimitType() {
        return plan_limit_type_enum_1.PlanLimitType.EXAMINATION;
    }
    async assertAndRecordResourceAccess(student, resource) {
        if (resource.deletedAt !== null ||
            resource.status !== resource_enums_1.ResourceStatus.PUBLISHED ||
            !student.departmentId ||
            resource.departmentId !== student.departmentId) {
            throw new common_1.NotFoundException('Resource not found');
        }
        if (resource.conversionStatus !== resource_enums_1.ConversionStatus.READY &&
            resource.conversionStatus !== resource_enums_1.ConversionStatus.NOT_REQUIRED) {
            throw new common_1.ForbiddenException('Resource is not ready for viewing');
        }
        const category = resource.fileKind === resource_enums_1.FileKind.VIDEO
            ? null
            : await this.categoriesRepository.findOne({
                where: { id: resource.categoryId },
            });
        const limitType = this.resolveResourceLimitType(resource, category);
        const now = new Date();
        const effective = await this.subscriptionsService.getEffectiveSubscription(student.id, now);
        await this.dataSource.transaction(async (manager) => {
            const sub = await this.lockActiveSubscription(manager, student.id, effective.id, now);
            const limit = await manager.findOne(plan_limit_entity_1.PlanLimit, {
                where: { planId: sub.planId, limitType },
            });
            const existing = await manager.findOne(resource_access_entity_1.ResourceAccess, {
                where: {
                    studentId: student.id,
                    resourceId: resource.id,
                    subscriptionId: sub.id,
                },
            });
            if (!limit || !limit.canAccess) {
                const used = await this.countUsageForLimitType(manager, sub.id, limitType);
                throw new common_1.ForbiddenException({
                    statusCode: 403,
                    code: 'PLAN_NOT_ALLOWED',
                    message: `Your current plan does not include access to ${this.formatLimitLabel(limitType)}. Upgrade your plan to view this content.`,
                    details: {
                        limitType,
                        maxItems: limit?.maxItems ?? null,
                        used,
                    },
                });
            }
            if (existing) {
                existing.accessCount += 1;
                existing.lastAccessedAt = now;
                await manager.save(resource_access_entity_1.ResourceAccess, existing);
                return;
            }
            const used = await this.countUsageForLimitType(manager, sub.id, limitType);
            if (limit.maxItems !== null && used >= limit.maxItems) {
                throw new common_1.ForbiddenException({
                    statusCode: 403,
                    code: 'PLAN_LIMIT_REACHED',
                    message: `You have reached your ${this.formatLimitLabel(limitType)} limit (${limit.maxItems}) on your current plan. Upgrade your plan for more access.`,
                    details: {
                        limitType,
                        maxItems: limit.maxItems,
                        used,
                    },
                });
            }
            const record = manager.create(resource_access_entity_1.ResourceAccess, {
                studentId: student.id,
                resourceId: resource.id,
                subscriptionId: sub.id,
                firstAccessedAt: now,
                lastAccessedAt: now,
                accessCount: 1,
            });
            await manager.save(resource_access_entity_1.ResourceAccess, record);
        });
    }
    async assertAndRecordExaminationAccess(student, exam) {
        if (exam.deletedAt !== null ||
            !student.departmentId ||
            exam.departmentId !== student.departmentId) {
            throw new common_1.NotFoundException('Examination not found');
        }
        if (exam.conversionStatus !== resource_enums_1.ConversionStatus.READY &&
            exam.conversionStatus !== resource_enums_1.ConversionStatus.NOT_REQUIRED) {
            throw new common_1.NotFoundException('Examination not found');
        }
        const limitType = this.resolveExaminationLimitType();
        const now = new Date();
        const effective = await this.subscriptionsService.getEffectiveSubscription(student.id, now);
        await this.dataSource.transaction(async (manager) => {
            const sub = await this.lockActiveSubscription(manager, student.id, effective.id, now);
            const limit = await manager.findOne(plan_limit_entity_1.PlanLimit, {
                where: { planId: sub.planId, limitType },
            });
            const existing = await manager.findOne(examination_access_entity_1.ExaminationAccess, {
                where: {
                    studentId: student.id,
                    examinationId: exam.id,
                    subscriptionId: sub.id,
                },
            });
            if (!limit || !limit.canAccess) {
                const used = await this.countUsageForLimitType(manager, sub.id, limitType);
                throw new common_1.ForbiddenException({
                    statusCode: 403,
                    code: 'PLAN_NOT_ALLOWED',
                    message: 'Your current plan does not include access to examinations. Upgrade your plan to view past papers.',
                    details: {
                        limitType,
                        maxItems: limit?.maxItems ?? null,
                        used,
                    },
                });
            }
            if (existing) {
                existing.accessCount += 1;
                existing.lastAccessedAt = now;
                await manager.save(examination_access_entity_1.ExaminationAccess, existing);
                return;
            }
            const used = await this.countUsageForLimitType(manager, sub.id, limitType);
            if (limit.maxItems !== null && used >= limit.maxItems) {
                throw new common_1.ForbiddenException({
                    statusCode: 403,
                    code: 'PLAN_LIMIT_REACHED',
                    message: `You have reached your examination limit (${limit.maxItems}) on your current plan. Upgrade your plan for more access.`,
                    details: {
                        limitType,
                        maxItems: limit.maxItems,
                        used,
                    },
                });
            }
            const record = manager.create(examination_access_entity_1.ExaminationAccess, {
                studentId: student.id,
                examinationId: exam.id,
                subscriptionId: sub.id,
                firstAccessedAt: now,
                lastAccessedAt: now,
                accessCount: 1,
            });
            await manager.save(examination_access_entity_1.ExaminationAccess, record);
        });
    }
    async lockActiveSubscription(manager, studentId, subscriptionId, now) {
        const locked = await manager
            .createQueryBuilder(subscription_entity_1.Subscription, 'sub')
            .setLock('pessimistic_write')
            .where('sub.id = :id', { id: subscriptionId })
            .getOne();
        if (locked &&
            (locked.expiresAt === null || locked.expiresAt.getTime() > now.getTime())) {
            return locked;
        }
        const fallback = await this.subscriptionsService.ensureFreeSubscription(studentId, manager);
        const lockedFallback = await manager
            .createQueryBuilder(subscription_entity_1.Subscription, 'sub')
            .setLock('pessimistic_write')
            .where('sub.id = :id', { id: fallback.id })
            .getOneOrFail();
        return lockedFallback;
    }
    async countUsageForLimitType(manager, subscriptionId, limitType) {
        if (limitType === plan_limit_type_enum_1.PlanLimitType.EXAMINATION) {
            return manager.count(examination_access_entity_1.ExaminationAccess, {
                where: { subscriptionId },
            });
        }
        if (limitType === plan_limit_type_enum_1.PlanLimitType.VIDEO) {
            const row = await manager
                .createQueryBuilder(resource_access_entity_1.ResourceAccess, 'ra')
                .innerJoin('ra.resource', 'res')
                .select('COUNT(*)::int', 'count')
                .where('ra.subscriptionId = :subscriptionId', { subscriptionId })
                .andWhere('res.fileKind = :videoKind', { videoKind: resource_enums_1.FileKind.VIDEO })
                .getRawOne();
            return Number(row?.count ?? 0);
        }
        const row = await manager
            .createQueryBuilder(resource_access_entity_1.ResourceAccess, 'ra')
            .innerJoin('ra.resource', 'res')
            .innerJoin('res.category', 'cat')
            .select('COUNT(*)::int', 'count')
            .where('ra.subscriptionId = :subscriptionId', { subscriptionId })
            .andWhere('res.fileKind != :videoKind', { videoKind: resource_enums_1.FileKind.VIDEO })
            .andWhere(`COALESCE(cat.plan_limit_type, '${plan_limit_type_enum_1.PlanLimitType.OTHER}') = :limitType`, { limitType })
            .getRawOne();
        return Number(row?.count ?? 0);
    }
    formatLimitLabel(limitType) {
        return limitType.toLowerCase().replaceAll('_', ' ');
    }
};
exports.PlanAccessService = PlanAccessService;
exports.PlanAccessService = PlanAccessService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        subscriptions_service_1.SubscriptionsService,
        typeorm_2.Repository])
], PlanAccessService);
//# sourceMappingURL=plan-access.service.js.map