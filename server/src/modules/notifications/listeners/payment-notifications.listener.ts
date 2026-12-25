import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  PAYMENT_APPROVED_EVENT,
  PAYMENT_REJECTED_EVENT,
  PaymentApprovedEvent,
  PaymentRejectedEvent,
} from '../../payments/events/payment.events';
import { NotificationType } from '../enums/notification.enums';
import { NotificationsService } from '../services/notifications.service';

@Injectable()
export class PaymentNotificationsListener {
  private readonly logger = new Logger(PaymentNotificationsListener.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @OnEvent(PAYMENT_APPROVED_EVENT)
  async handlePaymentApproved(event: PaymentApprovedEvent): Promise<void> {
    try {
      await this.notificationsService.createForPaymentEvent(
        event.studentId,
        NotificationType.PAYMENT_APPROVED,
        event.paymentId,
      );
      await this.notificationsService.processPendingBatch();
    } catch (error) {
      this.logger.error(
        `Failed to enqueue PAYMENT_APPROVED notification for payment ${event.paymentId}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  @OnEvent(PAYMENT_REJECTED_EVENT)
  async handlePaymentRejected(event: PaymentRejectedEvent): Promise<void> {
    try {
      await this.notificationsService.createForPaymentEvent(
        event.studentId,
        NotificationType.PAYMENT_REJECTED,
        event.paymentId,
      );
      await this.notificationsService.processPendingBatch();
    } catch (error) {
      this.logger.error(
        `Failed to enqueue PAYMENT_REJECTED notification for payment ${event.paymentId}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
