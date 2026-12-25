import { INestApplication, ValidationPipe } from '@nestjs/common';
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
import { Payment } from '../src/modules/payments/entities/payment.entity';
import { PlanLimitType } from '../src/modules/plans/enums/plan-limit-type.enum';
import { Category } from '../src/modules/resources/entities/category.entity';
import { Resource } from '../src/modules/resources/entities/resource.entity';
import {
  ConversionStatus,
  FileKind,
  ResourceStatus,
} from '../src/modules/resources/enums/resource.enums';
import { User } from '../src/modules/users/entities/user.entity';

describe('Dashboard & Reports (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  let superToken: string;
  let admin1Token: string;
  let admin2Token: string;
  let studentToken: string;

  let faculty1Id: string;
  let faculty2Id: string;
  let studentId: string;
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
    }).compile();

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

    const suffix = Date.now();
    const facultyRepo = dataSource.getRepository(Faculty);
    const deptRepo = dataSource.getRepository(Department);

    const fac1 = await facultyRepo.save({ name: `Rpt Fac1 ${suffix}` });
    const fac2 = await facultyRepo.save({ name: `Rpt Fac2 ${suffix}` });
    faculty1Id = fac1.id;
    faculty2Id = fac2.id;

    const dept1 = await deptRepo.save({
      name: `Rpt Dept1 ${suffix}`,
      code: `RD1${suffix % 1000}`,
      facultyId: faculty1Id,
    });
    const dept2 = await deptRepo.save({
      name: `Rpt Dept2 ${suffix}`,
      code: `RD2${suffix % 1000}`,
      facultyId: faculty2Id,
    });

    const pwd = await hashSecret('TestPass123');
    const userRepo = dataSource.getRepository(User);

    await userRepo.save({
      fullName: 'Reports Super Admin',
      email: `rpt.super.${suffix}@ju.edu.et`,
      passwordHash: pwd,
      role: Role.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
    });

    const admin1 = await userRepo.save({
      fullName: 'Reports Admin One',
      email: `rpt.admin1.${suffix}@ju.edu.et`,
      passwordHash: pwd,
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      facultyId: faculty1Id,
    });

    await userRepo.save({
      fullName: 'Reports Admin Two',
      email: `rpt.admin2.${suffix}@ju.edu.et`,
      passwordHash: pwd,
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      facultyId: faculty2Id,
    });

    const stu = await userRepo.save({
      fullName: 'Reports Student',
      email: `rpt.student.${suffix}@ju.edu.et`,
      passwordHash: pwd,
      role: Role.STUDENT,
      status: UserStatus.ACTIVE,
      facultyId: faculty1Id,
      departmentId: dept1.id,
    });
    studentId = stu.id;

    // Seed one resource in faculty1 and one in faculty2 to verify isolated faculty cache
    const cat = await dataSource.getRepository(Category).save({
      name: `Rpt Cat ${suffix}`,
      isActive: true,
      isSystem: false,
    });
    const resRepo = dataSource.getRepository(Resource);
    await resRepo.save({
      title: 'Fac1 Resource',
      facultyId: faculty1Id,
      departmentId: dept1.id,
      categoryId: cat.id,
      fileKind: FileKind.DOCUMENT,
      originalStorageKey: `k1-${suffix}`,
      originalName: 'doc1.pdf',
      originalMimeType: 'application/pdf',
      originalSizeBytes: '1024',
      conversionStatus: ConversionStatus.NOT_REQUIRED,
      status: ResourceStatus.PUBLISHED,
      uploaderId: admin1.id,
    });
    await resRepo.save({
      title: 'Fac2 Resource',
      facultyId: faculty2Id,
      departmentId: dept2.id,
      categoryId: cat.id,
      fileKind: FileKind.VIDEO,
      originalStorageKey: `k2-${suffix}`,
      originalName: 'vid2.mp4',
      originalMimeType: 'video/mp4',
      originalSizeBytes: '2048',
      conversionStatus: ConversionStatus.NOT_REQUIRED,
      status: ResourceStatus.DRAFT,
      uploaderId: admin1.id,
    });

    superToken = await loginAs(`rpt.super.${suffix}@ju.edu.et`, 'TestPass123');
    admin1Token = await loginAs(
      `rpt.admin1.${suffix}@ju.edu.et`,
      'TestPass123',
    );
    admin2Token = await loginAs(
      `rpt.admin2.${suffix}@ju.edu.et`,
      'TestPass123',
    );
    studentToken = await loginAs(
      `rpt.student.${suffix}@ju.edu.et`,
      'TestPass123',
    );

    const planRes = await request(app.getHttpServer())
      .post('/api/v1/plans')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        name: `Rpt Plan ${suffix}`,
        price: 200,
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
        bankName: `Rpt Bank ${suffix}`,
        holderName: 'Jimma University',
        accountNumber: `2000${suffix % 1000000}`,
        type: BankAccountType.BANK,
        status: BankAccountStatus.ACTIVE,
      })
      .expect(201);
    bankAccountId = (bankRes.body as { id: string }).id;

    // Submit & approve one payment on 2026-04-10 Addis time
    const sub = await request(app.getHttpServer())
      .post('/api/v1/student/payments')
      .set('Authorization', `Bearer ${studentToken}`)
      .field('planId', planId)
      .field('bankAccountId', bankAccountId)
      .field('transactionReference', `RPT-REF-${suffix}`)
      .expect(201);
    const payId = (sub.body as { id: string }).id;

    await dataSource.getRepository(Payment).update(payId, {
      submittedAt: new Date('2026-04-10T12:00:00.000Z'),
    });

    await request(app.getHttpServer())
      .post(`/api/v1/payments/${payId}/approve`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);
  });

  afterAll(async () => {
    await app.close();
  });

  it('enforces RBAC: STUDENT gets 403 on all reports; ADMIN gets 403 on payment/system reports and cross-faculty overview', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/reports/payments/summary')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .get(`/api/v1/reports/faculty/overview?facultyId=${faculty1Id}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/reports/payments/summary')
      .set('Authorization', `Bearer ${admin1Token}`)
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/reports/system/overview')
      .set('Authorization', `Bearer ${admin1Token}`)
      .expect(403);

    await request(app.getHttpServer())
      .get(`/api/v1/reports/faculty/overview?facultyId=${faculty2Id}`)
      .set('Authorization', `Bearer ${admin1Token}`)
      .expect(403);
  });

  it('returns payment summary and timeseries with date range and zero-filled empty days', async () => {
    const summaryRes = await request(app.getHttpServer())
      .get('/api/v1/reports/payments/summary?from=2026-04-10&to=2026-04-10')
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    const summary = summaryRes.body as {
      totalSubmissions: number;
      approved: number;
      totalApprovedAmount: string;
    };
    expect(summary.totalSubmissions).toBeGreaterThanOrEqual(1);
    expect(summary.approved).toBeGreaterThanOrEqual(1);
    expect(typeof summary.totalApprovedAmount).toBe('string');

    const tsRes = await request(app.getHttpServer())
      .get('/api/v1/reports/payments/timeseries?from=2026-04-09&to=2026-04-11')
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    const days = tsRes.body as Array<{
      date: string;
      submissions: number;
      approvedAmount: string;
    }>;
    expect(days).toHaveLength(3);
    expect(days[0].date).toBe('2026-04-09');
    expect(days[1].date).toBe('2026-04-10');
    expect(days[1].submissions).toBeGreaterThanOrEqual(1);
    expect(days[2].date).toBe('2026-04-11');
  });

  it('returns system, students (without sensitive fields), and subscriptions reports', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/reports/system/overview')
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    const studentsRes = await request(app.getHttpServer())
      .get('/api/v1/reports/students?search=Reports')
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    const rows = (studentsRes.body as { data: Array<Record<string, unknown>> })
      .data;
    expect(rows.length).toBeGreaterThanOrEqual(1);
    const first = rows[0];
    expect(first).not.toHaveProperty('passwordHash');
    expect(first).not.toHaveProperty('receiptStorageKey');

    const detailRes = await request(app.getHttpServer())
      .get(`/api/v1/reports/students/${studentId}`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);
    const detail = detailRes.body as {
      profile: Record<string, unknown>;
      payments: unknown[];
    };
    expect(detail.profile).not.toHaveProperty('passwordHash');
    expect(detail.payments.length).toBeGreaterThanOrEqual(1);

    await request(app.getHttpServer())
      .get('/api/v1/reports/subscriptions')
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);
  });

  it('isolates faculty overview cache per ADMIN faculty', async () => {
    const res1 = await request(app.getHttpServer())
      .get('/api/v1/reports/faculty/overview')
      .set('Authorization', `Bearer ${admin1Token}`)
      .expect(200);

    const res2 = await request(app.getHttpServer())
      .get('/api/v1/reports/faculty/overview')
      .set('Authorization', `Bearer ${admin2Token}`)
      .expect(200);

    const body1 = res1.body as {
      faculty: { id: string };
      resources: { published: number; draft: number };
    };
    const body2 = res2.body as {
      faculty: { id: string };
      resources: { published: number; draft: number };
    };

    expect(body1.faculty.id).toBe(faculty1Id);
    expect(body2.faculty.id).toBe(faculty2Id);
    expect(body1.resources.published).toBe(1);
    expect(body2.resources.published).toBe(0);
    expect(body2.resources.draft).toBe(1);
  });
});
