"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const student_devices_controller_1 = require("./controllers/student-devices.controller");
const student_notifications_controller_1 = require("./controllers/student-notifications.controller");
const device_token_entity_1 = require("./entities/device-token.entity");
const notification_entity_1 = require("./entities/notification.entity");
const notification_reconcile_job_1 = require("./jobs/notification-reconcile.job");
const notification_worker_job_1 = require("./jobs/notification-worker.job");
const payment_notifications_listener_1 = require("./listeners/payment-notifications.listener");
const firebase_push_provider_1 = require("./providers/firebase-push.provider");
const noop_push_provider_1 = require("./providers/noop-push.provider");
const push_provider_interface_1 = require("./providers/push-provider.interface");
const devices_service_1 = require("./services/devices.service");
const notifications_service_1 = require("./services/notifications.service");
let NotificationsModule = class NotificationsModule {
};
exports.NotificationsModule = NotificationsModule;
exports.NotificationsModule = NotificationsModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([device_token_entity_1.DeviceToken, notification_entity_1.Notification])],
        controllers: [student_devices_controller_1.StudentDevicesController, student_notifications_controller_1.StudentNotificationsController],
        providers: [
            devices_service_1.DevicesService,
            notifications_service_1.NotificationsService,
            payment_notifications_listener_1.PaymentNotificationsListener,
            notification_worker_job_1.NotificationWorkerJob,
            notification_reconcile_job_1.NotificationReconcileJob,
            {
                provide: push_provider_interface_1.PUSH_PROVIDER,
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    if (firebase_push_provider_1.FirebasePushProvider.hasCredentials(configService)) {
                        return new firebase_push_provider_1.FirebasePushProvider(configService);
                    }
                    return new noop_push_provider_1.NoopPushProvider(configService);
                },
            },
        ],
        exports: [notifications_service_1.NotificationsService, devices_service_1.DevicesService],
    })
], NotificationsModule);
//# sourceMappingURL=notifications.module.js.map