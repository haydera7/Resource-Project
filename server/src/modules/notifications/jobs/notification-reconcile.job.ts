import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { NotificationsService } from '../services/notifications.service';

@Injectable()
export class NotificationReconcileJob {
  private readonly logger = new Logger(NotificationReconcileJob.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @Cron('*/5 * * * *')
  async reconcile(): Promise<void> {
    try {
      const created =
        await this.notificationsService.reconcileMissingPaymentNotifications();
      if (created > 0) {
        this.logger.log(
          `Reconciled ${created} missing payment notification(s)`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Notification reconciliation error: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
