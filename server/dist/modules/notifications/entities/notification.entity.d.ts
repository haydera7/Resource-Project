import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { NotificationStatus, NotificationType } from '../enums/notification.enums';
export interface NotificationPayloadData {
    type: NotificationType;
    paymentId: string;
}
export declare class Notification extends BaseEntity {
    userId: string;
    user: User;
    type: NotificationType;
    title: string;
    body: string;
    data: NotificationPayloadData;
    referenceId: string;
    status: NotificationStatus;
    attempts: number;
    lastError: string | null;
    nextAttemptAt: Date | null;
    sentAt: Date | null;
    readAt: Date | null;
}
