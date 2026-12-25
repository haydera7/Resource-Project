import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Repository } from 'typeorm';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { Payment } from '../../payments/entities/payment.entity';
import { PaymentStatus } from '../../payments/enums/payment.enums';
import { Notification } from '../entities/notification.entity';
import {
  NotificationStatus,
  NotificationType,
} from '../enums/notification.enums';
import {
  PUSH_PROVIDER,
  type PushProvider,
} from '../providers/push-provider.interface';
import { buildNotificationTemplate } from '../templates/notification.templates';
import { DevicesService } from './devices.service';

export interface NotificationInboxItem {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: { type: NotificationType; paymentId: string };
  readAt: Date | null;
  createdAt: Date;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly workerConcurrency: number;
  private readonly maxAttempts: number;
  private isProcessing = false;

  constructor(
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly devicesService: DevicesService,
    @Inject(PUSH_PROVIDER)
    private readonly pushProvider: PushProvider,
    @InjectRepository(Notification)
    private readonly notificationsRepository: Repository<Notification>,
  ) {
    this.workerConcurrency = this.configService.get<number>(
      'fcm.workerConcurrency',
      5,
    );
    this.maxAttempts = this.configService.get<number>('fcm.maxAttempts', 3);
  }

  async createForPaymentEvent(
    userId: string,
    type: NotificationType,
    paymentId: string,
  ): Promise<void> {
    const template = buildNotificationTemplate(type, paymentId);

    await this.notificationsRepository
      .createQueryBuilder()
      .insert()
      .into(Notification)
      .values({
        userId,
        type,
        title: template.title,
        body: template.body,
        data: template.data,
        referenceId: paymentId,
        status: NotificationStatus.PENDING,
        attempts: 0,
        nextAttemptAt: null,
      })
      .orIgnore()
      .execute();
  }

  async processPendingBatch(): Promise<number> {
    if (this.isProcessing) {
      return 0;
    }
    this.isProcessing = true;

    try {
      const dueItems = await this.dataSource.transaction(async (manager) => {
        const rows = await manager
          .createQueryBuilder(Notification, 'n')
          .setLock('pessimistic_write')
          .setOnLocked('skip_locked')
          .where('n.status = :status', { status: NotificationStatus.PENDING })
          .andWhere(
            '(n.next_attempt_at IS NULL OR n.next_attempt_at <= :now)',
            {
              now: new Date(),
            },
          )
          .orderBy('n.createdAt', 'ASC')
          .limit(this.workerConcurrency)
          .getMany();

        return rows;
      });

      if (dueItems.length === 0) {
        return 0;
      }

      await Promise.all(dueItems.map((item) => this.deliverOne(item.id)));
      return dueItems.length;
    } finally {
      this.isProcessing = false;
    }
  }

  async deliverOne(notificationId: string): Promise<void> {
    const notification = await this.notificationsRepository.findOne({
      where: { id: notificationId },
    });
    if (!notification || notification.status !== NotificationStatus.PENDING) {
      return;
    }

    const activeTokens = await this.devicesService.getActiveTokensForUser(
      notification.userId,
    );

    if (activeTokens.length === 0) {
      await this.notificationsRepository.update(notification.id, {
        status: NotificationStatus.SKIPPED_NO_DEVICE,
        nextAttemptAt: null,
        lastError: null,
      });
      return;
    }

    const nextAttempts = notification.attempts + 1;
    const tokens = activeTokens.map((t) => t.token);

    try {
      const result = await this.pushProvider.sendMulticast({
        tokens,
        title: notification.title,
        body: notification.body,
        data: {
          type: notification.type,
          paymentId: notification.data.paymentId,
        },
      });

      if (result.invalidTokens.length > 0) {
        await this.devicesService.revokeTokens(result.invalidTokens);
      }

      if (result.successCount > 0) {
        await this.notificationsRepository.update(notification.id, {
          status: NotificationStatus.SENT,
          attempts: nextAttempts,
          sentAt: new Date(),
          lastError: result.errorMessage ?? null,
          nextAttemptAt: null,
        });
        return;
      }

      const errorText =
        result.errorMessage ??
        (result.invalidTokens.length > 0
          ? 'All registered device tokens were invalid or unregistered'
          : 'Push delivery failed');

      await this.handleDeliveryFailure(
        notification.id,
        nextAttempts,
        errorText,
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown push provider error';
      await this.handleDeliveryFailure(notification.id, nextAttempts, message);
    }
  }

  private async handleDeliveryFailure(
    notificationId: string,
    attempts: number,
    errorMessage: string,
  ): Promise<void> {
    if (attempts >= this.maxAttempts) {
      await this.notificationsRepository.update(notificationId, {
        status: NotificationStatus.FAILED,
        attempts,
        lastError: errorMessage,
        nextAttemptAt: null,
      });
      this.logger.warn(
        `Notification ${notificationId} marked FAILED after ${attempts} attempts: ${errorMessage}`,
      );
      return;
    }

    const backoffMs = attempts * 30_000;
    await this.notificationsRepository.update(notificationId, {
      status: NotificationStatus.PENDING,
      attempts,
      lastError: errorMessage,
      nextAttemptAt: new Date(Date.now() + backoffMs),
    });
  }

  async reconcileMissingPaymentNotifications(): Promise<number> {
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);

    const missingPayments = await this.dataSource
      .createQueryBuilder(Payment, 'p')
      .leftJoin(
        Notification,
        'n',
        'n.reference_id = p.id AND n.user_id = p.student_id AND n.type IN (:...types)',
        {
          types: [
            NotificationType.PAYMENT_APPROVED,
            NotificationType.PAYMENT_REJECTED,
          ],
        },
      )
      .where('p.status IN (:...statuses)', {
        statuses: [PaymentStatus.APPROVED, PaymentStatus.REJECTED],
      })
      .andWhere('p.decided_at >= :cutoff', { cutoff })
      .andWhere('n.id IS NULL')
      .select(['p.id', 'p.studentId', 'p.status'])
      .getMany();

    let created = 0;
    for (const payment of missingPayments) {
      const type =
        payment.status === PaymentStatus.APPROVED
          ? NotificationType.PAYMENT_APPROVED
          : NotificationType.PAYMENT_REJECTED;

      try {
        await this.createForPaymentEvent(payment.studentId, type, payment.id);
        created++;
      } catch (error) {
        this.logger.error(
          `Reconciliation failed for payment ${payment.id}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    return created;
  }

  async listForStudent(
    userId: string,
    query: PaginationQueryDto,
  ): Promise<PaginatedResponse<NotificationInboxItem>> {
    const [items, total] = await this.notificationsRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: query.skip,
      take: query.limit,
    });

    const mapped: NotificationInboxItem[] = items.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      body: n.body,
      data: n.data,
      readAt: n.readAt,
      createdAt: n.createdAt,
    }));

    return createPaginatedResponse(mapped, total, query);
  }

  async getUnreadCount(userId: string): Promise<{ unreadCount: number }> {
    const unreadCount = await this.notificationsRepository.count({
      where: { userId, readAt: IsNull() },
    });
    return { unreadCount };
  }

  async markAsRead(
    userId: string,
    notificationId: string,
  ): Promise<NotificationInboxItem> {
    const notification = await this.notificationsRepository.findOne({
      where: { id: notificationId, userId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (!notification.readAt) {
      notification.readAt = new Date();
      await this.notificationsRepository.save(notification);
    }

    return {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      body: notification.body,
      data: notification.data,
      readAt: notification.readAt,
      createdAt: notification.createdAt,
    };
  }

  async markAllAsRead(userId: string): Promise<{ updatedCount: number }> {
    const result = await this.notificationsRepository.update(
      { userId, readAt: IsNull() },
      { readAt: new Date() },
    );
    return { updatedCount: result.affected ?? 0 };
  }
}
