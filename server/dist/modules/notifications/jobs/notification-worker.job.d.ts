import { NotificationsService } from '../services/notifications.service';
export declare class NotificationWorkerJob {
    private readonly notificationsService;
    private readonly logger;
    constructor(notificationsService: NotificationsService);
    handlePendingNotifications(): Promise<void>;
}
