import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { Notification } from '../entities/notification.entity';
import { NotificationType } from '../enums/notification.enums';
import { type PushProvider } from '../providers/push-provider.interface';
import { DevicesService } from './devices.service';
export interface NotificationInboxItem {
    id: string;
    type: NotificationType;
    title: string;
    body: string;
    data: {
        type: NotificationType;
        paymentId: string;
    };
    readAt: Date | null;
    createdAt: Date;
}
export declare class NotificationsService {
    private readonly dataSource;
    private readonly configService;
    private readonly devicesService;
    private readonly pushProvider;
    private readonly notificationsRepository;
    private readonly logger;
    private readonly workerConcurrency;
    private readonly maxAttempts;
    private isProcessing;
    constructor(dataSource: DataSource, configService: ConfigService, devicesService: DevicesService, pushProvider: PushProvider, notificationsRepository: Repository<Notification>);
    createForPaymentEvent(userId: string, type: NotificationType, paymentId: string): Promise<void>;
    processPendingBatch(): Promise<number>;
    deliverOne(notificationId: string): Promise<void>;
    private handleDeliveryFailure;
    reconcileMissingPaymentNotifications(): Promise<number>;
    listForStudent(userId: string, query: PaginationQueryDto): Promise<PaginatedResponse<NotificationInboxItem>>;
    getUnreadCount(userId: string): Promise<{
        unreadCount: number;
    }>;
    markAsRead(userId: string, notificationId: string): Promise<NotificationInboxItem>;
    markAllAsRead(userId: string): Promise<{
        updatedCount: number;
    }>;
}
