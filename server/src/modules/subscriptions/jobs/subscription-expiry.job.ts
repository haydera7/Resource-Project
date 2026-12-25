import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { SubscriptionStatus } from '../enums/subscription-status.enum';
import {
  SUBSCRIPTION_EXPIRED_EVENT,
  SubscriptionExpiredEvent,
} from '../events/subscription.events';

@Injectable()
export class SubscriptionExpiryJob {
  private readonly logger = new Logger(SubscriptionExpiryJob.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async expireOverdueSubscriptions(): Promise<number> {
    const expiredRows: Array<{
      id: string;
      student_id: string;
      plan_id: string;
      expires_at: Date;
    }> = await this.dataSource.query(
      `
      UPDATE "subscriptions"
      SET "status" = $1::"subscription_status_enum",
          "updated_at" = now()
      WHERE "status" = $2::"subscription_status_enum"
        AND "expires_at" IS NOT NULL
        AND "expires_at" <= now()
      RETURNING "id", "student_id", "plan_id", "expires_at"
      `,
      [SubscriptionStatus.EXPIRED, SubscriptionStatus.ACTIVE],
    );

    for (const row of expiredRows) {
      this.eventEmitter.emit(
        SUBSCRIPTION_EXPIRED_EVENT,
        new SubscriptionExpiredEvent(
          row.id,
          row.student_id,
          row.plan_id,
          new Date(row.expires_at),
        ),
      );
    }

    if (expiredRows.length > 0) {
      this.logger.log(`Expired ${expiredRows.length} overdue subscription(s)`);
    }

    return expiredRows.length;
  }
}
