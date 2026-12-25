"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const payment_entity_1 = require("../../payments/entities/payment.entity");
const payment_enums_1 = require("../../payments/enums/payment.enums");
const notification_entity_1 = require("../entities/notification.entity");
const notification_enums_1 = require("../enums/notification.enums");
const push_provider_interface_1 = require("../providers/push-provider.interface");
const notification_templates_1 = require("../templates/notification.templates");
const devices_service_1 = require("./devices.service");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    dataSource;
    configService;
    devicesService;
    pushProvider;
    notificationsRepository;
    logger = new common_1.Logger(NotificationsService_1.name);
    workerConcurrency;
    maxAttempts;
    isProcessing = false;
    constructor(dataSource, configService, devicesService, pushProvider, notificationsRepository) {
        this.dataSource = dataSource;
        this.configService = configService;
        this.devicesService = devicesService;
        this.pushProvider = pushProvider;
        this.notificationsRepository = notificationsRepository;
        this.workerConcurrency = this.configService.get('fcm.workerConcurrency', 5);
        this.maxAttempts = this.configService.get('fcm.maxAttempts', 3);
    }
    async createForPaymentEvent(userId, type, paymentId) {
        const template = (0, notification_templates_1.buildNotificationTemplate)(type, paymentId);
        await this.notificationsRepository
            .createQueryBuilder()
            .insert()
            .into(notification_entity_1.Notification)
            .values({
            userId,
            type,
            title: template.title,
            body: template.body,
            data: template.data,
            referenceId: paymentId,
            status: notification_enums_1.NotificationStatus.PENDING,
            attempts: 0,
            nextAttemptAt: null,
        })
            .orIgnore()
            .execute();
    }
    async processPendingBatch() {
        if (this.isProcessing) {
            return 0;
        }
        this.isProcessing = true;
        try {
            const dueItems = await this.dataSource.transaction(async (manager) => {
                const rows = await manager
                    .createQueryBuilder(notification_entity_1.Notification, 'n')
                    .setLock('pessimistic_write')
                    .setOnLocked('skip_locked')
                    .where('n.status = :status', { status: notification_enums_1.NotificationStatus.PENDING })
                    .andWhere('(n.next_attempt_at IS NULL OR n.next_attempt_at <= :now)', {
                    now: new Date(),
                })
                    .orderBy('n.createdAt', 'ASC')
                    .limit(this.workerConcurrency)
                    .getMany();
                return rows;
            });
            if (dueItems.length === 0) {
                return 0;
            }
            await Promise.all(dueItems.map((item) => this.deliverOne(item.id)));
            return dueItems.length;
        }
        finally {
            this.isProcessing = false;
        }
    }
    async deliverOne(notificationId) {
        const notification = await this.notificationsRepository.findOne({
            where: { id: notificationId },
        });
        if (!notification || notification.status !== notification_enums_1.NotificationStatus.PENDING) {
            return;
        }
        const activeTokens = await this.devicesService.getActiveTokensForUser(notification.userId);
        if (activeTokens.length === 0) {
            await this.notificationsRepository.update(notification.id, {
                status: notification_enums_1.NotificationStatus.SKIPPED_NO_DEVICE,
                nextAttemptAt: null,
                lastError: null,
            });
            return;
        }
        const nextAttempts = notification.attempts + 1;
        const tokens = activeTokens.map((t) => t.token);
        try {
            const result = await this.pushProvider.sendMulticast({
                tokens,
                title: notification.title,
                body: notification.body,
                data: {
                    type: notification.type,
                    paymentId: notification.data.paymentId,
                },
            });
            if (result.invalidTokens.length > 0) {
                await this.devicesService.revokeTokens(result.invalidTokens);
            }
            if (result.successCount > 0) {
                await this.notificationsRepository.update(notification.id, {
                    status: notification_enums_1.NotificationStatus.SENT,
                    attempts: nextAttempts,
                    sentAt: new Date(),
                    lastError: result.errorMessage ?? null,
                    nextAttemptAt: null,
                });
                return;
            }
            const errorText = result.errorMessage ??
                (result.invalidTokens.length > 0
                    ? 'All registered device tokens were invalid or unregistered'
                    : 'Push delivery failed');
            await this.handleDeliveryFailure(notification.id, nextAttempts, errorText);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown push provider error';
            await this.handleDeliveryFailure(notification.id, nextAttempts, message);
        }
    }
    async handleDeliveryFailure(notificationId, attempts, errorMessage) {
        if (attempts >= this.maxAttempts) {
            await this.notificationsRepository.update(notificationId, {
                status: notification_enums_1.NotificationStatus.FAILED,
                attempts,
                lastError: errorMessage,
                nextAttemptAt: null,
            });
            this.logger.warn(`Notification ${notificationId} marked FAILED after ${attempts} attempts: ${errorMessage}`);
            return;
        }
        const backoffMs = attempts * 30_000;
        await this.notificationsRepository.update(notificationId, {
            status: notification_enums_1.NotificationStatus.PENDING,
            attempts,
            lastError: errorMessage,
            nextAttemptAt: new Date(Date.now() + backoffMs),
        });
    }
    async reconcileMissingPaymentNotifications() {
        const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);
        const missingPayments = await this.dataSource
            .createQueryBuilder(payment_entity_1.Payment, 'p')
            .leftJoin(notification_entity_1.Notification, 'n', 'n.reference_id = p.id AND n.user_id = p.student_id AND n.type IN (:...types)', {
            types: [
                notification_enums_1.NotificationType.PAYMENT_APPROVED,
                notification_enums_1.NotificationType.PAYMENT_REJECTED,
            ],
        })
            .where('p.status IN (:...statuses)', {
            statuses: [payment_enums_1.PaymentStatus.APPROVED, payment_enums_1.PaymentStatus.REJECTED],
        })
            .andWhere('p.decided_at >= :cutoff', { cutoff })
            .andWhere('n.id IS NULL')
            .select(['p.id', 'p.studentId', 'p.status'])
            .getMany();
        let created = 0;
        for (const payment of missingPayments) {
            const type = payment.status === payment_enums_1.PaymentStatus.APPROVED
                ? notification_enums_1.NotificationType.PAYMENT_APPROVED
                : notification_enums_1.NotificationType.PAYMENT_REJECTED;
            try {
                await this.createForPaymentEvent(payment.studentId, type, payment.id);
                created++;
            }
            catch (error) {
                this.logger.error(`Reconciliation failed for payment ${payment.id}: ${error instanceof Error ? error.message : String(error)}`);
            }
        }
        return created;
    }
    async listForStudent(userId, query) {
        const [items, total] = await this.notificationsRepository.findAndCount({
            where: { userId },
            order: { createdAt: 'DESC' },
            skip: query.skip,
            take: query.limit,
        });
        const mapped = items.map((n) => ({
            id: n.id,
            type: n.type,
            title: n.title,
            body: n.body,
            data: n.data,
            readAt: n.readAt,
            createdAt: n.createdAt,
        }));
        return (0, pagination_helper_1.createPaginatedResponse)(mapped, total, query);
    }
    async getUnreadCount(userId) {
        const unreadCount = await this.notificationsRepository.count({
            where: { userId, readAt: (0, typeorm_2.IsNull)() },
        });
        return { unreadCount };
    }
    async markAsRead(userId, notificationId) {
        const notification = await this.notificationsRepository.findOne({
            where: { id: notificationId, userId },
        });
        if (!notification) {
            throw new common_1.NotFoundException('Notification not found');
        }
        if (!notification.readAt) {
            notification.readAt = new Date();
            await this.notificationsRepository.save(notification);
        }
        return {
            id: notification.id,
            type: notification.type,
            title: notification.title,
            body: notification.body,
            data: notification.data,
            readAt: notification.readAt,
            createdAt: notification.createdAt,
        };
    }
    async markAllAsRead(userId) {
        const result = await this.notificationsRepository.update({ userId, readAt: (0, typeorm_2.IsNull)() }, { readAt: new Date() });
        return { updatedCount: result.affected ?? 0 };
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, common_1.Inject)(push_provider_interface_1.PUSH_PROVIDER)),
    __param(4, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        config_1.ConfigService,
        devices_service_1.DevicesService, Object, typeorm_2.Repository])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map