import { NotificationsService } from '../services/notifications.service';
export declare class NotificationReconcileJob {
    private readonly notificationsService;
    private readonly logger;
    constructor(notificationsService: NotificationsService);
    reconcile(): Promise<void>;
}
