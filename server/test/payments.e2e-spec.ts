import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import sharp from 'sharp';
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
import {
  PaymentFlagCode,
  PaymentStatus,
} from '../src/modules/payments/enums/payment.enums';
import { PlanLimitType } from '../src/modules/plans/enums/plan-limit-type.enum';
import {
  SignedGetUrlParams,
  SignedUrlResult,
  STORAGE_SERVICE,
  StorageService,
  UploadFromStreamParams,
} from '../src/modules/storage/interfaces/storage-service.interface';
import { SubscriptionsService } from '../src/modules/subscriptions/services/subscriptions.service';
import { User } from '../src/modules/users/entities/user.entity';

class InMemoryPaymentStorageService implements StorageService {
  readonly objects = new Map<string, Buffer>();

  async uploadFromStream(params: UploadFromStreamParams): Promise<void> {
    const chunks: Buffer[] = [];
    for await (const chunk of params.stream) {
      chunks.push(
        Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array),
      );
    }
    this.objects.set(params.key, Buffer.concat(chunks));
  }

  async downloadToFile(key: string, destinationPath: string): Promise<void> {
    const buf = this.objects.get(key);
    if (!buf) throw new Error(`Missing key ${key}`);
    await pipeline(Readable.from(buf), createWriteStream(destinationPath));
  }

  delete(key: string): Promise<void> {
    this.objects.delete(key);
    return Promise.resolve();
  }

  createSignedGetUrl(params: SignedGetUrlParams): Promise<SignedUrlResult> {
    return Promise.resolve({
      url: `https://signed.local/${encodeURIComponent(params.key)}`,
      expiresAt: new Date(Date.now() + 300_000),
    });
  }

  exists(key: string): Promise<boolean> {
    return Promise.resolve(this.objects.has(key));
  }
}

describe('Payments Submission & Verification (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let subscriptionsService: SubscriptionsService;
  const memoryStorage = new InMemoryPaymentStorageService();

  let superToken: string;
  let adminToken: string;
  let stu1Token: string;
  let stu2Token: string;
  let stu1Id: string;

  let facultyId: string;
  let deptId: string;
  let planId: string;
  let inactivePlanId: string;
  let bankId: string;
  let inactiveBankId: string;

  const runId = Date.now().toString();
  const superEmail = `pay-e2e-super-${runId}@ju.edu.et`;
  const adminEmail = `pay-e2e-admin-${runId}@ju.edu.et`;
  const stu1Email = `pay-e2e-stu1-${runId}@ju.edu.et`;
  const stu2Email = `pay-e2e-stu2-${runId}@ju.edu.et`;

  let exifJpegBuffer: Buffer;

  beforeAll(async () => {
    // Create a JPEG containing EXIF metadata to verify sharp strips it
    exifJpegBuffer = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: { r: 20, g: 120, b: 200 },
      },
    })
      .jpeg()
      .withMetadata({ exif: { IFD0: { ImageDescription: 'SecretGPS' } } })
      .toBuffer();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(STORAGE_SERVICE)
      .useValue(memoryStorage)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    dataSource = app.get(DataSource);
    subscriptionsService = app.get(SubscriptionsService);

    const passwordHash = await hashSecret('Password123');
    const faculty = await dataSource.getRepository(Faculty).save(
      dataSource.getRepository(Faculty).create({
        name: `Pay Faculty ${runId}`,
      }),
    );
    facultyId = faculty.id;

    const dept = await dataSource.getRepository(Department).save(
      dataSource.getRepository(Department).create({
        name: `Pay Dept ${runId}`,
        code: `PY${runId.slice(-4)}`,
        facultyId,
      }),
    );
    deptId = dept.id;

    await dataSource.getRepository(User).save([
      dataSource.getRepository(User).create({
        fullName: 'Pay Super',
        email: superEmail,
        passwordHash,
        role: Role.SUPER_ADMIN,
        status: UserStatus.ACTIVE,
      }),
      dataSource.getRepository(User).create({
        fullName: 'Pay Admin',
        email: adminEmail,
        passwordHash,
        role: Role.ADMIN,
        status: UserStatus.ACTIVE,
        facultyId,
      }),
    ]);

    const reg1 = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Pay Student 1',
        email: stu1Email,
        password: 'Password123',
        facultyId,
        departmentId: deptId,
      })
      .expect(201);
    stu1Id = (reg1.body as { user: { id: string } }).user.id;

    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Pay Student 2',
        email: stu2Email,
        password: 'Password123',
        facultyId,
        departmentId: deptId,
      })
      .expect(201);

    superToken = (
      (
        await request(app.getHttpServer())
          .post('/api/v1/auth/login')
          .send({ email: superEmail, password: 'Password123' })
          .expect(200)
      ).body as { accessToken: string }
    ).accessToken;

    adminToken = (
      (
        await request(app.getHttpServer())
          .post('/api/v1/auth/login')
          .send({ email: adminEmail, password: 'Password123' })
          .expect(200)
      ).body as { accessToken: string }
    ).accessToken;

    stu1Token = (
      (
        await request(app.getHttpServer())
          .post('/api/v1/auth/login')
          .send({ email: stu1Email, password: 'Password123' })
          .expect(200)
      ).body as { accessToken: string }
    ).accessToken;

    stu2Token = (
      (
        await request(app.getHttpServer())
          .post('/api/v1/auth/login')
          .send({ email: stu2Email, password: 'Password123' })
          .expect(200)
      ).body as { accessToken: string }
    ).accessToken;

    // Create active & inactive plans
    planId = (
      (
        await request(app.getHttpServer())
          .post('/api/v1/plans')
          .set('Authorization', `Bearer ${superToken}`)
          .send({
            name: `Pay Plan ${runId}`,
            price: 250,
            durationDays: 30,
            limits: [
              {
                limitType: PlanLimitType.EXAMINATION,
                canAccess: true,
                maxItems: null,
              },
            ],
          })
          .expect(201)
      ).body as { id: string }
    ).id;

    inactivePlanId = (
      (
        await request(app.getHttpServer())
          .post('/api/v1/plans')
          .set('Authorization', `Bearer ${superToken}`)
          .send({
            name: `Inactive Pay Plan ${runId}`,
            price: 100,
            durationDays: 15,
          })
          .expect(201)
      ).body as { id: string }
    ).id;

    await request(app.getHttpServer())
      .post(`/api/v1/plans/${inactivePlanId}/deactivate`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    // Create active & inactive bank accounts
    bankId = (
      (
        await request(app.getHttpServer())
          .post('/api/v1/bank-accounts')
          .set('Authorization', `Bearer ${superToken}`)
          .send({
            bankName: `Pay Bank ${runId}`,
            holderName: 'JU SRMS',
            accountNumber: `1000-${runId.slice(-6)}`,
            type: BankAccountType.BANK,
            status: BankAccountStatus.ACTIVE,
          })
          .expect(201)
      ).body as { id: string }
    ).id;

    inactiveBankId = (
      (
        await request(app.getHttpServer())
          .post('/api/v1/bank-accounts')
          .set('Authorization', `Bearer ${superToken}`)
          .send({
            bankName: `Inactive Bank ${runId}`,
            holderName: 'JU SRMS',
            accountNumber: `2000-${runId.slice(-6)}`,
            type: BankAccountType.BANK,
            status: BankAccountStatus.INACTIVE,
          })
          .expect(201)
      ).body as { id: string }
    ).id;
  });

  afterAll(async () => {
    if (dataSource && dataSource.isInitialized) {
      // Triggers block DELETE on payments/verifications/events; clean up in-memory/unrelated test rows or leave immutable rows
      // Since payments are permanent and reference plan/bank/users with RESTRICT, we only close app cleanly here.
      await dataSource.query(
        `DELETE FROM "refresh_tokens" WHERE "user_id" IN (SELECT id FROM "users" WHERE email IN ($1, $2, $3, $4))`,
        [superEmail, adminEmail, stu1Email, stu2Email],
      );
    }
    if (app) {
      await app.close();
    }
  });

  it('validates submission rules, strips EXIF, enforces idempotency, flags duplicates, and handles reject/resubmit', async () => {
    // Neither reference nor receipt -> 400
    await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankId)
      .expect(400);

    // Extra amount field rejected by ValidationPipe whitelist
    await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankId)
      .field('transactionReference', `REF-${runId}`)
      .field('amount', '1.00')
      .expect(400);

    // Inactive plan or inactive bank account refused
    await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', inactivePlanId)
      .field('bankAccountId', bankId)
      .field('transactionReference', `REF-${runId}`)
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', inactiveBankId)
      .field('transactionReference', `REF-${runId}`)
      .expect(409);

    // Mismatched magic bytes rejected
    await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankId)
      .attach('receipt', Buffer.from('not-a-jpeg'), 'fake.jpg')
      .expect(400);

    // Oversized file (> 5 MB) rejected
    await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankId)
      .attach('receipt', Buffer.alloc(5 * 1024 * 1024 + 100), 'big.jpg')
      .expect(413);

    // Parallel submissions with same Idempotency-Key create ONE payment with EXIF stripped
    const idemKey = `idem-${runId}`;
    const [subA, subB] = await Promise.all([
      request(app.getHttpServer())
        .post('/api/v1/student/payments')
        .set('Authorization', `Bearer ${stu1Token}`)
        .set('Idempotency-Key', idemKey)
        .field('planId', planId)
        .field('bankAccountId', bankId)
        .field('transactionReference', `FT-${runId}`)
        .attach('receipt', exifJpegBuffer, 'receipt.jpg'),
      request(app.getHttpServer())
        .post('/api/v1/student/payments')
        .set('Authorization', `Bearer ${stu1Token}`)
        .set('Idempotency-Key', idemKey)
        .field('planId', planId)
        .field('bankAccountId', bankId)
        .field('transactionReference', `FT-${runId}`)
        .attach('receipt', exifJpegBuffer, 'receipt.jpg'),
    ]);

    expect([subA.status, subB.status]).toEqual([201, 201]);
    const pay1Id = (subA.body as { id: string }).id;
    expect((subB.body as { id: string }).id).toBe(pay1Id);
    expect((subA.body as { expectedAmount: number }).expectedAmount).toBe(250);

    // Verify stored receipt has EXIF stripped
    const storedKey = Array.from(memoryStorage.objects.keys())[0];
    const storedMeta = await sharp(
      memoryStorage.objects.get(storedKey),
    ).metadata();
    expect(storedMeta.exif).toBeUndefined();

    // Second pending submission by same student -> 409 PENDING_PAYMENT_EXISTS
    const dupPending = await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankId)
      .field('transactionReference', `FT-OTHER-${runId}`)
      .expect(409);
    expect((dupPending.body as { code: string }).code).toBe(
      'PENDING_PAYMENT_EXISTS',
    );

    // Super Admin lists pending payments
    const listRes = await request(app.getHttpServer())
      .get('/api/v1/payments?status=PENDING&limit=20')
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);
    expect(
      (listRes.body as { data: Array<{ id: string }> }).data.some(
        (p) => p.id === pay1Id,
      ),
    ).toBe(true);

    // Another student cannot read stu1's payment or receipt URL
    await request(app.getHttpServer())
      .get(`/api/v1/student/payments/${pay1Id}`)
      .set('Authorization', `Bearer ${stu2Token}`)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/api/v1/payments/${pay1Id}/receipt-url`)
      .set('Authorization', `Bearer ${stu1Token}`)
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/payments')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);

    // Reject without reason -> 400
    await request(app.getHttpServer())
      .post(`/api/v1/payments/${pay1Id}/reject`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ reason: '' })
      .expect(400);

    // Reject with reason succeeds
    await request(app.getHttpServer())
      .post(`/api/v1/payments/${pay1Id}/reject`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ reason: 'Amount mismatch on receipt' })
      .expect(200);

    // Database triggers block direct SQL UPDATE or DELETE on decided payment, verification, and event
    await expect(
      dataSource.query(
        `UPDATE "payments" SET "status" = 'PENDING' WHERE "id" = $1`,
        [pay1Id],
      ),
    ).rejects.toThrow(/cannot be modified/i);

    await expect(
      dataSource.query(`DELETE FROM "payments" WHERE "id" = $1`, [pay1Id]),
    ).rejects.toThrow(/forbidden/i);

    await expect(
      dataSource.query(
        `UPDATE "payment_verifications" SET "reason" = 'hacked' WHERE "payment_id" = $1`,
        [pay1Id],
      ),
    ).rejects.toThrow(/forbidden/i);

    await expect(
      dataSource.query(`DELETE FROM "payment_events" WHERE "payment_id" = $1`, [
        pay1Id,
      ]),
    ).rejects.toThrow(/forbidden/i);

    // Rejected student can resubmit with same reference -> creates new record with REFERENCE_PREVIOUSLY_REJECTED flag
    const resub = await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankId)
      .field('transactionReference', `FT-${runId}`)
      .expect(201);
    const pay2Id = (resub.body as { id: string }).id;
    expect(pay2Id).not.toBe(pay1Id);

    const detail = await request(app.getHttpServer())
      .get(`/api/v1/payments/${pay2Id}`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);
    expect(
      (detail.body as { flags: Array<{ code: PaymentFlagCode }> }).flags.some(
        (f) => f.code === PaymentFlagCode.REFERENCE_PREVIOUSLY_REJECTED,
      ),
    ).toBe(true);

    // Atomicity: forced failure inside activate rolls back verification & payment stays PENDING
    const activateSpy = jest
      .spyOn(subscriptionsService, 'activate')
      .mockRejectedValueOnce(new Error('Simulated activation failure'));

    await request(app.getHttpServer())
      .post(`/api/v1/payments/${pay2Id}/approve`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(500);
    activateSpy.mockRestore();

    const stillPending = await request(app.getHttpServer())
      .get(`/api/v1/payments/${pay2Id}`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);
    expect((stillPending.body as { status: PaymentStatus }).status).toBe(
      PaymentStatus.PENDING,
    );
    expect(
      (stillPending.body as { verification: unknown }).verification,
    ).toBeNull();

    // Concurrency: two parallel approvals of pay2Id -> one 200, one 409 PAYMENT_ALREADY_DECIDED
    const [appA, appB] = await Promise.all([
      request(app.getHttpServer())
        .post(`/api/v1/payments/${pay2Id}/approve`)
        .set('Authorization', `Bearer ${superToken}`),
      request(app.getHttpServer())
        .post(`/api/v1/payments/${pay2Id}/approve`)
        .set('Authorization', `Bearer ${superToken}`),
    ]);
    expect([appA.status, appB.status].sort((a, b) => a - b)).toEqual([
      200, 409,
    ]);
    const appErr = appA.status === 409 ? appA : appB;
    expect((appErr.body as { code: string }).code).toBe(
      'PAYMENT_ALREADY_DECIDED',
    );

    // Active paid student cannot submit another payment
    await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu1Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankId)
      .field('transactionReference', `NEW-${runId}`)
      .expect(409);

    // Student 2 racing with same reference as already-approved pay2Id -> 409 TRANSACTION_REFERENCE_USED
    const refDup = await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${stu2Token}`)
      .field('planId', planId)
      .field('bankAccountId', bankId)
      .field('transactionReference', `ft_${runId}`)
      .expect(409);
    expect((refDup.body as { code: string }).code).toBe(
      'TRANSACTION_REFERENCE_USED',
    );

    // Deletion guard: Plan with payments cannot be deleted (409)
    await request(app.getHttpServer())
      .delete(`/api/v1/plans/${planId}`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(409);

    // Clean up subscription check: stu1 has 1 active paid subscription
    const stu1Sub = await subscriptionsService.getEffectiveSubscription(stu1Id);
    expect(stu1Sub.planId).toBe(planId);
  });
});
