import { INestApplication, ValidationPipe } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { Role } from '../src/common/constants/roles.enum';
import { UserStatus } from '../src/common/constants/user-status.enum';
import { GlobalExceptionFilter } from '../src/common/filters/global-exception.filter';
import { hashSecret } from '../src/common/helpers/password.helper';
import { Department } from '../src/modules/academic/entities/department.entity';
import { Faculty } from '../src/modules/academic/entities/faculty.entity';
import {
  BankAccountStatus,
  BankAccountType,
} from '../src/modules/bank-accounts/enums/bank-account.enums';
import { DeviceToken } from '../src/modules/notifications/entities/device-token.entity';
import { Notification } from '../src/modules/notifications/entities/notification.entity';
import {
  NotificationStatus,
  NotificationType,
} from '../src/modules/notifications/enums/notification.enums';
import {
  PUSH_PROVIDER,
  PushMessage,
  PushProvider,
  PushSendResult,
} from '../src/modules/notifications/providers/push-provider.interface';
import { NotificationsService } from '../src/modules/notifications/services/notifications.service';
import { Payment } from '../src/modules/payments/entities/payment.entity';
import { PaymentStatus } from '../src/modules/payments/enums/payment.enums';
import {
  PAYMENT_APPROVED_EVENT,
  PaymentApprovedEvent,
} from '../src/modules/payments/events/payment.events';
import { PlanLimitType } from '../src/modules/plans/enums/plan-limit-type.enum';
import { User } from '../src/modules/users/entities/user.entity';

class MockPushProvider implements PushProvider {
  sentMessages: PushMessage[] = [];
  nextResult: PushSendResult | null = null;
  throwError: Error | null = null;

  reset() {
    this.sentMessages = [];
    this.nextResult = null;
    this.throwError = null;
  }

  sendMulticast(message: PushMessage): Promise<PushSendResult> {
    this.sentMessages.push(message);
    if (this.throwError) {
      return Promise.reject(this.throwError);
    }
    if (this.nextResult) {
      return Promise.resolve(this.nextResult);
    }
    return Promise.resolve({
      successCount: message.tokens.length,
      failedCount: 0,
      invalidTokens: [],
    });
  }
}

describe('Notifications & Devices (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let notificationsService: NotificationsService;
  let eventEmitter: EventEmitter2;
  const mockPush = new MockPushProvider();

  let superToken: string;
  let stu1Token: string;
  let stu2Token: string;
  let stu1Id: string;
  let stu2Id: string;
  let planId: string;
  let bankAccountId: string;

  async function loginAs(email: string, password: string): Promise<string> {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);
    return (res.body as { accessToken: string }).accessToken;
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PUSH_PROVIDER)
      .useValue(mockPush)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    dataSource = moduleFixture.get(DataSource);
    notificationsService = moduleFixture.get(NotificationsService);
    eventEmitter = moduleFixture.get(EventEmitter2);

    const suffix = Date.now();
    const faculty = await dataSource.getRepository(Faculty).save({
      name: `Notif Faculty ${suffix}`,
    });
    const dept = await dataSource.getRepository(Department).save({
      name: `Notif Dept ${suffix}`,
      code: `ND${suffix % 10000}`,
      facultyId: faculty.id,
    });

    const pwd = await hashSecret('TestPass123');
    const userRepo = dataSource.getRepository(User);

    await userRepo.save({
      fullName: 'Notif Super Admin',
      email: `notif.super.${suffix}@ju.edu.et`,
      passwordHash: pwd,
      role: Role.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
    });

    const stu1 = await userRepo.save({
      fullName: 'Notif Student One',
      email: `notif.stu1.${suffix}@ju.edu.et`,
      passwordHash: pwd,
      role: Role.STUDENT,
      status: UserStatus.ACTIVE,
      facultyId: faculty.id,
      departmentId: dept.id,
    });
    stu1Id = stu1.id;

    const stu2 = await userRepo.save({
      fullName: 'Notif Student Two',
      email: `notif.stu2.${suffix}@ju.edu.et`,
      passwordHash: pwd,
      role: Role.STUDENT,
      status: UserStatus.ACTIVE,
      facultyId: faculty.id,
      departmentId: dept.id,
    });
    stu2Id = stu2.id;

    superToken = await loginAs(
      `notif.super.${suffix}@ju.edu.et`,
      'TestPass123',
    );
    stu1Token = await loginAs(`notif.stu1.${suffix}@ju.edu.et`, 'TestPass123');
    stu2Token = await loginAs(`notif.stu2.${suffix}@ju.edu.et`, 'TestPass123');

    const planRes = await request(app.getHttpServer())
      .post('/api/v1/plans')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        name: `Notif Plan ${suffix}`,
        price: 150,
        durationDays: 30,
        limits: [
          {
            limitType: PlanLimitType.EXAMINATION,
            canAccess: true,
            maxItems: null,
          },
          {
            limitType: PlanLimitType.LECTURE_NOTES,
            canAccess: true,
            maxItems: null,
          },
          { limitType: PlanLimitType.VIDEO, canAccess: true, maxItems: null },
          {
            limitType: PlanLimitType.PROJECT,
            canAccess: true,
            maxItems: null,
          },
          {
            limitType: PlanLimitType.ASSIGNMENT,
            canAccess: true,
            maxItems: null,
          },
          {
            limitType: PlanLimitType.PRESENTATION,
            canAccess: true,
            maxItems: null,
          },
          { limitType: PlanLimitType.OTHER, canAccess: true, maxItems: null },
        ],
      })
      .expect(201);
    planId = (planRes.body as { id: string }).id;

    const bankRes = await request(app.getHttpServer())
      .post('/api/v1/bank-accounts')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        bankName: `Notif Bank ${suffix}`,
        holderName: 'Jimma University',
        accountNumber: `1000${suffix % 1000000}`,
        type: BankAccountType.BANK,
        status: BankAccountStatus.ACTIVE,
      })
      .expect(201);
    bankAccountId = (bankRes.body as { id: string }).id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers, reassigns to new user, and unregisters device tokens', async () => {
    const sharedToken = `fcm-shared-${Date.now()}`;

    await request(app.getHttpServer())
      .post('/api/v1/student/devices')
      .set('Authorization', `Bearer ${stu1Token}`)
      .send({ token: sharedToken, platform: 'ANDROID' })
      .expect(200);

    // Reassign to stu2
    await request(app.getHttpServer())
      .post('/api/v1/student/devices')
      .set('Authorization', `Bearer ${stu2Token}`)
      .send({ token: sharedToken, platform: 'ANDROID' })
      .expect(200);

    const record = await dataSource
      .getRepository(DeviceToken)
      .findOneByOrFail({ token: sharedToken });
    expect(record.userId).toBe(stu2Id);
    expect(record.revokedAt).toBeNull();

    // Unregister on logout
    await request(app.getHttpServer())
      .delete('/api/v1/student/devices')
      .set('Authorization', `Bearer ${stu2Token}`)
      .send({ token: sharedToken })
      .expect(204);

    const revoked = await dataSource
      .getRepository(DeviceToken)
      .findOneByOrFail({ token: sharedToken });
    expect(revoked.revokedAt).not.toBeNull();
  });

  it('sends generic push on payment approval & rejection, respects inbox isolation, and hides rejection reason', async () => {
    mockPush.reset();
    const stu1Device = `fcm-stu1-${Date.now()}`;
    await request(app.getHttpServer())
      .post('/api/v1/student/devices')
      .set('Authorization', `Bearer ${stu1Token}`)
      .send({ token: stu1Device, platform: 'ANDROID' })
      .expect(200);

    // 1. Submit & Reject first payment
    const sub1 = await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankAccountId)
      .field('transactionReference', `REF-REJ-${Date.now()}`)
      .expect(201);
    const rejPaymentId = (sub1.body as { id: string }).id;

    const secretReason = 'Receipt amount does not match';
    await request(app.getHttpServer())
      .post(`/api/v1/payments/${rejPaymentId}/reject`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ reason: secretReason })
      .expect(200);

    // Allow async listener to finish
    await new Promise((r) => setTimeout(r, 100));

    expect(mockPush.sentMessages.length).toBeGreaterThanOrEqual(1);
    const rejPush = mockPush.sentMessages.find(
      (m) => m.data.paymentId === rejPaymentId,
    );
    expect(rejPush).toBeDefined();
    expect(rejPush!.body).toBe(
      'Your payment was not approved. Tap to see the reason.',
    );
    expect(rejPush!.body).not.toContain(secretReason);
    expect(rejPush!.data).toEqual({
      type: NotificationType.PAYMENT_REJECTED,
      paymentId: rejPaymentId,
    });

    // 2. Submit & Approve second payment
    mockPush.reset();
    const sub2 = await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankAccountId)
      .field('transactionReference', `REF-APP-${Date.now()}`)
      .expect(201);
    const appPaymentId = (sub2.body as { id: string }).id;

    await request(app.getHttpServer())
      .post(`/api/v1/payments/${appPaymentId}/approve`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    await new Promise((r) => setTimeout(r, 100));

    const appPush = mockPush.sentMessages.find(
      (m) => m.data.paymentId === appPaymentId,
    );
    expect(appPush).toBeDefined();
    expect(appPush!.body).toBe(
      'Your payment was approved. Your plan is now active.',
    );
    expect(appPush!.data).toEqual({
      type: NotificationType.PAYMENT_APPROVED,
      paymentId: appPaymentId,
    });

    // Duplicate event delivery creates at most one notification
    await eventEmitter.emitAsync(
      PAYMENT_APPROVED_EVENT,
      new PaymentApprovedEvent(appPaymentId, stu1Id, planId, 'sub-ignored'),
    );
    const dupCount = await dataSource.getRepository(Notification).count({
      where: {
        userId: stu1Id,
        type: NotificationType.PAYMENT_APPROVED,
        referenceId: appPaymentId,
      },
    });
    expect(dupCount).toBe(1);

    // Inbox endpoints: stu1 sees 2 unread, stu2 sees 0 and gets 404 on stu1's notification
    const unreadRes = await request(app.getHttpServer())
      .get('/api/v1/student/notifications/unread-count')
      .set('Authorization', `Bearer ${stu1Token}`)
      .expect(200);
    expect((unreadRes.body as { unreadCount: number }).unreadCount).toBe(2);

    const listRes = await request(app.getHttpServer())
      .get('/api/v1/student/notifications')
      .set('Authorization', `Bearer ${stu1Token}`)
      .expect(200);
    const items = (listRes.body as { data: Array<{ id: string }> }).data;
    expect(items.length).toBe(2);

    // stu2 cannot mark stu1's notification as read
    await request(app.getHttpServer())
      .post(`/api/v1/student/notifications/${items[0].id}/read`)
      .set('Authorization', `Bearer ${stu2Token}`)
      .expect(404);

    // stu1 marks one read, then read-all
    await request(app.getHttpServer())
      .post(`/api/v1/student/notifications/${items[0].id}/read`)
      .set('Authorization', `Bearer ${stu1Token}`)
      .expect(200);

    await request(app.getHttpServer())
      .post('/api/v1/student/notifications/read-all')
      .set('Authorization', `Bearer ${stu1Token}`)
      .expect(200);

    const afterReadAll = await request(app.getHttpServer())
      .get('/api/v1/student/notifications/unread-count')
      .set('Authorization', `Bearer ${stu1Token}`)
      .expect(200);
    expect((afterReadAll.body as { unreadCount: number }).unreadCount).toBe(0);
  });

  it('marks SKIPPED_NO_DEVICE when user has no active tokens and keeps inbox item', async () => {
    mockPush.reset();
    // stu2 has no active tokens right now
    const sub = await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu2Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankAccountId)
      .field('transactionReference', `REF-NODEV-${Date.now()}`)
      .expect(201);
    const payId = (sub.body as { id: string }).id;

    await request(app.getHttpServer())
      .post(`/api/v1/payments/${payId}/reject`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ reason: 'Missing receipt' })
      .expect(200);

    await new Promise((r) => setTimeout(r, 100));

    const notif = await dataSource.getRepository(Notification).findOneByOrFail({
      userId: stu2Id,
      referenceId: payId,
    });
    expect(notif.status).toBe(NotificationStatus.SKIPPED_NO_DEVICE);
    expect(mockPush.sentMessages.length).toBe(0);
  });

  it('revokes invalid tokens and marks FAILED after max retries without changing payment status', async () => {
    mockPush.reset();
    const badToken = `fcm-bad-${Date.now()}`;
    await request(app.getHttpServer())
      .post('/api/v1/student/devices')
      .set('Authorization', `Bearer ${stu2Token}`)
      .send({ token: badToken, platform: 'ANDROID' })
      .expect(200);

    mockPush.nextResult = {
      successCount: 0,
      failedCount: 1,
      invalidTokens: [badToken],
    };

    const fakeRefId = '11111111-1111-4111-8111-111111111111';
    await notificationsService.createForPaymentEvent(
      stu2Id,
      NotificationType.PAYMENT_APPROVED,
      fakeRefId,
    );
    await notificationsService.processPendingBatch();

    const tokenRow = await dataSource
      .getRepository(DeviceToken)
      .findOneByOrFail({ token: badToken });
    expect(tokenRow.revokedAt).not.toBeNull();

    // Now test provider error -> retries -> FAILED
    const goodToken = `fcm-good-${Date.now()}`;
    await request(app.getHttpServer())
      .post('/api/v1/student/devices')
      .set('Authorization', `Bearer ${stu2Token}`)
      .send({ token: goodToken, platform: 'ANDROID' })
      .expect(200);

    mockPush.reset();
    mockPush.throwError = new Error('FCM 503 Unavailable');

    const failRefId = '22222222-2222-4222-8222-222222222222';
    await notificationsService.createForPaymentEvent(
      stu2Id,
      NotificationType.PAYMENT_REJECTED,
      failRefId,
    );

    const notifRepo = dataSource.getRepository(Notification);
    for (let i = 0; i < 3; i++) {
      await notifRepo.update(
        { userId: stu2Id, referenceId: failRefId },
        { nextAttemptAt: null },
      );
      await notificationsService.processPendingBatch();
    }

    const failedNotif = await notifRepo.findOneByOrFail({
      userId: stu2Id,
      referenceId: failRefId,
    });
    expect(failedNotif.status).toBe(NotificationStatus.FAILED);
    expect(failedNotif.attempts).toBe(3);
    expect(failedNotif.lastError).toContain('FCM 503 Unavailable');
  });

  it('reconciles missing notifications idempotently', async () => {
    mockPush.reset();
    const sub = await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu2Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankAccountId)
      .field('transactionReference', `REF-REC-${Date.now()}`)
      .expect(201);
    const payId = (sub.body as { id: string }).id;

    // Simulate crash by updating DB directly without emitting event
    await dataSource.getRepository(Payment).update(payId, {
      status: PaymentStatus.REJECTED,
      decidedAt: new Date(),
    });

    const createdFirst =
      await notificationsService.reconcileMissingPaymentNotifications();
    expect(createdFirst).toBeGreaterThanOrEqual(1);

    const createdSecond =
      await notificationsService.reconcileMissingPaymentNotifications();
    expect(createdSecond).toBe(0);

    const count = await dataSource.getRepository(Notification).count({
      where: { userId: stu2Id, referenceId: payId },
    });
    expect(count).toBe(1);
  });
});
