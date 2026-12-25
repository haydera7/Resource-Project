import { NotificationPayloadData } from '../entities/notification.entity';
import { NotificationType } from '../enums/notification.enums';

export interface NotificationTemplate {
  title: string;
  body: string;
  data: NotificationPayloadData;
}

const TEMPLATE_BUILDERS: Record<
  NotificationType,
  (paymentId: string) => NotificationTemplate
> = {
  [NotificationType.PAYMENT_APPROVED]: (paymentId: string) => ({
    title: 'Payment Approved',
    body: 'Your payment was approved. Your plan is now active.',
    data: {
      type: NotificationType.PAYMENT_APPROVED,
      paymentId,
    },
  }),
  [NotificationType.PAYMENT_REJECTED]: (paymentId: string) => ({
    title: 'Payment Not Approved',
    body: 'Your payment was not approved. Tap to see the reason.',
    data: {
      type: NotificationType.PAYMENT_REJECTED,
      paymentId,
    },
  }),
};

export function buildNotificationTemplate(
  type: NotificationType,
  paymentId: string,
): NotificationTemplate {
  return TEMPLATE_BUILDERS[type](paymentId);
}
