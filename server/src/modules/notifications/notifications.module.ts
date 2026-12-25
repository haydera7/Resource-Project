import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentDevicesController } from './controllers/student-devices.controller';
import { StudentNotificationsController } from './controllers/student-notifications.controller';
import { DeviceToken } from './entities/device-token.entity';
import { Notification } from './entities/notification.entity';
import { NotificationReconcileJob } from './jobs/notification-reconcile.job';
import { NotificationWorkerJob } from './jobs/notification-worker.job';
import { PaymentNotificationsListener } from './listeners/payment-notifications.listener';
import { FirebasePushProvider } from './providers/firebase-push.provider';
import { NoopPushProvider } from './providers/noop-push.provider';
import { PUSH_PROVIDER } from './providers/push-provider.interface';
import { DevicesService } from './services/devices.service';
import { NotificationsService } from './services/notifications.service';

@Module({
  imports: [TypeOrmModule.forFeature([DeviceToken, Notification])],
  controllers: [StudentDevicesController, StudentNotificationsController],
  providers: [
    DevicesService,
    NotificationsService,
    PaymentNotificationsListener,
    NotificationWorkerJob,
    NotificationReconcileJob,
    {
      provide: PUSH_PROVIDER,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        if (FirebasePushProvider.hasCredentials(configService)) {
          return new FirebasePushProvider(configService);
        }
        return new NoopPushProvider(configService);
      },
    },
  ],
  exports: [NotificationsService, DevicesService],
})
export class NotificationsModule {}
