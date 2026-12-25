import { NotificationType } from '../enums/notification.enums';
import { buildNotificationTemplate } from './notification.templates';

describe('notification.templates', () => {
  it('builds generic template for PAYMENT_APPROVED', () => {
    const tpl = buildNotificationTemplate(
      NotificationType.PAYMENT_APPROVED,
      'pay-123',
    );
    expect(tpl.title).toBe('Payment Approved');
    expect(tpl.body).toBe(
      'Your payment was approved. Your plan is now active.',
    );
    expect(tpl.data).toEqual({
      type: NotificationType.PAYMENT_APPROVED,
      paymentId: 'pay-123',
    });
  });

  it('builds generic template for PAYMENT_REJECTED without sensitive reason', () => {
    const tpl = buildNotificationTemplate(
      NotificationType.PAYMENT_REJECTED,
      'pay-456',
    );
    expect(tpl.title).toBe('Payment Not Approved');
    expect(tpl.body).toBe(
      'Your payment was not approved. Tap to see the reason.',
    );
    expect(tpl.data).toEqual({
      type: NotificationType.PAYMENT_REJECTED,
      paymentId: 'pay-456',
    });
  });
});
