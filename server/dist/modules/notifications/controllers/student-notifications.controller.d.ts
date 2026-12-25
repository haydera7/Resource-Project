import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { NotificationsService } from '../services/notifications.service';
export declare class StudentNotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    list(user: AuthenticatedUser, query: PaginationQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../services/notifications.service").NotificationInboxItem>>;
    getUnreadCount(user: AuthenticatedUser): Promise<{
        unreadCount: number;
    }>;
    markAsRead(user: AuthenticatedUser, id: string): Promise<import("../services/notifications.service").NotificationInboxItem>;
    markAllAsRead(user: AuthenticatedUser): Promise<{
        updatedCount: number;
    }>;
}
