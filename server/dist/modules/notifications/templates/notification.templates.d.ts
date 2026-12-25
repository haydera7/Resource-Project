import { NotificationPayloadData } from '../entities/notification.entity';
import { NotificationType } from '../enums/notification.enums';
export interface NotificationTemplate {
    title: string;
    body: string;
    data: NotificationPayloadData;
}
export declare function buildNotificationTemplate(type: NotificationType, paymentId: string): NotificationTemplate;
