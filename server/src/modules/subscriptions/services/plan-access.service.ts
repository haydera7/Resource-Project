import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { ExaminationAccess } from '../../examinations/entities/examination-access.entity';
import { Examination } from '../../examinations/entities/examination.entity';
import { PlanLimit } from '../../plans/entities/plan-limit.entity';
import { PlanLimitType } from '../../plans/enums/plan-limit-type.enum';
import { Category } from '../../resources/entities/category.entity';
import { ResourceAccess } from '../../resources/entities/resource-access.entity';
import { Resource } from '../../resources/entities/resource.entity';
import {
  ConversionStatus,
  FileKind,
  ResourceStatus,
} from '../../resources/enums/resource.enums';
import { Subscription } from '../entities/subscription.entity';
import { SubscriptionsService } from './subscriptions.service';

@Injectable()
export class PlanAccessService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly subscriptionsService: SubscriptionsService,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  resolveResourceLimitType(
    resource: Pick<Resource, 'fileKind' | 'categoryId'>,
    category?: Pick<Category, 'planLimitType'> | null,
  ): PlanLimitType {
    if (resource.fileKind === FileKind.VIDEO) {
      return PlanLimitType.VIDEO;
    }
    return category?.planLimitType ?? PlanLimitType.OTHER;
  }

  resolveExaminationLimitType(): PlanLimitType {
    return PlanLimitType.EXAMINATION;
  }

  async assertAndRecordResourceAccess(
    student: AuthenticatedUser,
    resource: Resource,
  ): Promise<void> {
    if (
      resource.deletedAt !== null ||
      resource.status !== ResourceStatus.PUBLISHED ||
      !student.departmentId ||
      resource.departmentId !== student.departmentId
    ) {
      throw new NotFoundException('Resource not found');
    }

    if (
      resource.conversionStatus !== ConversionStatus.READY &&
      resource.conversionStatus !== ConversionStatus.NOT_REQUIRED
    ) {
      throw new ForbiddenException('Resource is not ready for viewing');
    }

    const category =
      resource.fileKind === FileKind.VIDEO
        ? null
        : await this.categoriesRepository.findOne({
            where: { id: resource.categoryId },
          });

    const limitType = this.resolveResourceLimitType(resource, category);
    const now = new Date();
    const effective = await this.subscriptionsService.getEffectiveSubscription(
      student.id,
      now,
    );

    await this.dataSource.transaction(async (manager) => {
      const sub = await this.lockActiveSubscription(
        manager,
        student.id,
        effective.id,
        now,
      );

      const limit = await manager.findOne(PlanLimit, {
        where: { planId: sub.planId, limitType },
      });

      const existing = await manager.findOne(ResourceAccess, {
        where: {
          studentId: student.id,
          resourceId: resource.id,
          subscriptionId: sub.id,
        },
      });

      if (!limit || !limit.canAccess) {
        const used = await this.countUsageForLimitType(
          manager,
          sub.id,
          limitType,
        );
        throw new ForbiddenException({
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
        await manager.save(ResourceAccess, existing);
        return;
      }

      const used = await this.countUsageForLimitType(
        manager,
        sub.id,
        limitType,
      );
      if (limit.maxItems !== null && used >= limit.maxItems) {
        throw new ForbiddenException({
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

      const record = manager.create(ResourceAccess, {
        studentId: student.id,
        resourceId: resource.id,
        subscriptionId: sub.id,
        firstAccessedAt: now,
        lastAccessedAt: now,
        accessCount: 1,
      });
      await manager.save(ResourceAccess, record);
    });
  }

  async assertAndRecordExaminationAccess(
    student: AuthenticatedUser,
    exam: Examination,
  ): Promise<void> {
    if (
      exam.deletedAt !== null ||
      !student.departmentId ||
      exam.departmentId !== student.departmentId
    ) {
      throw new NotFoundException('Examination not found');
    }

    if (
      exam.conversionStatus !== ConversionStatus.READY &&
      exam.conversionStatus !== ConversionStatus.NOT_REQUIRED
    ) {
      throw new NotFoundException('Examination not found');
    }

    const limitType = this.resolveExaminationLimitType();
    const now = new Date();
    const effective = await this.subscriptionsService.getEffectiveSubscription(
      student.id,
      now,
    );

    await this.dataSource.transaction(async (manager) => {
      const sub = await this.lockActiveSubscription(
        manager,
        student.id,
        effective.id,
        now,
      );

      const limit = await manager.findOne(PlanLimit, {
        where: { planId: sub.planId, limitType },
      });

      const existing = await manager.findOne(ExaminationAccess, {
        where: {
          studentId: student.id,
          examinationId: exam.id,
          subscriptionId: sub.id,
        },
      });

      if (!limit || !limit.canAccess) {
        const used = await this.countUsageForLimitType(
          manager,
          sub.id,
          limitType,
        );
        throw new ForbiddenException({
          statusCode: 403,
          code: 'PLAN_NOT_ALLOWED',
          message:
            'Your current plan does not include access to examinations. Upgrade your plan to view past papers.',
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
        await manager.save(ExaminationAccess, existing);
        return;
      }

      const used = await this.countUsageForLimitType(
        manager,
        sub.id,
        limitType,
      );
      if (limit.maxItems !== null && used >= limit.maxItems) {
        throw new ForbiddenException({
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

      const record = manager.create(ExaminationAccess, {
        studentId: student.id,
        examinationId: exam.id,
        subscriptionId: sub.id,
        firstAccessedAt: now,
        lastAccessedAt: now,
        accessCount: 1,
      });
      await manager.save(ExaminationAccess, record);
    });
  }

  private async lockActiveSubscription(
    manager: EntityManager,
    studentId: string,
    subscriptionId: string,
    now: Date,
  ): Promise<Subscription> {
    const locked = await manager
      .createQueryBuilder(Subscription, 'sub')
      .setLock('pessimistic_write')
      .where('sub.id = :id', { id: subscriptionId })
      .getOne();

    if (
      locked &&
      (locked.expiresAt === null || locked.expiresAt.getTime() > now.getTime())
    ) {
      return locked;
    }

    const fallback = await this.subscriptionsService.ensureFreeSubscription(
      studentId,
      manager,
    );
    const lockedFallback = await manager
      .createQueryBuilder(Subscription, 'sub')
      .setLock('pessimistic_write')
      .where('sub.id = :id', { id: fallback.id })
      .getOneOrFail();

    return lockedFallback;
  }

  private async countUsageForLimitType(
    manager: EntityManager,
    subscriptionId: string,
    limitType: PlanLimitType,
  ): Promise<number> {
    if (limitType === PlanLimitType.EXAMINATION) {
      return manager.count(ExaminationAccess, {
        where: { subscriptionId },
      });
    }

    if (limitType === PlanLimitType.VIDEO) {
      const row = await manager
        .createQueryBuilder(ResourceAccess, 'ra')
        .innerJoin('ra.resource', 'res')
        .select('COUNT(*)::int', 'count')
        .where('ra.subscriptionId = :subscriptionId', { subscriptionId })
        .andWhere('res.fileKind = :videoKind', { videoKind: FileKind.VIDEO })
        .getRawOne<{ count: number }>();
      return Number(row?.count ?? 0);
    }

    const row = await manager
      .createQueryBuilder(ResourceAccess, 'ra')
      .innerJoin('ra.resource', 'res')
      .innerJoin('res.category', 'cat')
      .select('COUNT(*)::int', 'count')
      .where('ra.subscriptionId = :subscriptionId', { subscriptionId })
      .andWhere('res.fileKind != :videoKind', { videoKind: FileKind.VIDEO })
      .andWhere(
        `COALESCE(cat.plan_limit_type, '${PlanLimitType.OTHER}') = :limitType`,
        { limitType },
      )
      .getRawOne<{ count: number }>();
    return Number(row?.count ?? 0);
  }

  private formatLimitLabel(limitType: PlanLimitType): string {
    return limitType.toLowerCase().replaceAll('_', ' ');
  }
}
