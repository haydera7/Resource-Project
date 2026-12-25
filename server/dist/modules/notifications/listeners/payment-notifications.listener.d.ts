import { PaymentApprovedEvent, PaymentRejectedEvent } from '../../payments/events/payment.events';
import { NotificationsService } from '../services/notifications.service';
export declare class PaymentNotificationsListener {
    private readonly notificationsService;
    private readonly logger;
    constructor(notificationsService: NotificationsService);
    handlePaymentApproved(event: PaymentApprovedEvent): Promise<void>;
    handlePaymentRejected(event: PaymentRejectedEvent): Promise<void>;
}
