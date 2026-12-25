import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { NotificationsService } from '../services/notifications.service';

@Injectable()
export class NotificationWorkerJob {
  private readonly logger = new Logger(NotificationWorkerJob.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @Interval(5000)
  async handlePendingNotifications(): Promise<void> {
    try {
      await this.notificationsService.processPendingBatch();
    } catch (error) {
      this.logger.error(
        `Notification worker error: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
