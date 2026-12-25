import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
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
import { Course } from '../src/modules/academic/entities/course.entity';
import { Department } from '../src/modules/academic/entities/department.entity';
import { Faculty } from '../src/modules/academic/entities/faculty.entity';
import { Examination } from '../src/modules/examinations/entities/examination.entity';
import { ExaminationType } from '../src/modules/examinations/enums/examination-type.enum';
import { Plan } from '../src/modules/plans/entities/plan.entity';
import { PlanLimitType } from '../src/modules/plans/enums/plan-limit-type.enum';
import { Category } from '../src/modules/resources/entities/category.entity';
import { Resource } from '../src/modules/resources/entities/resource.entity';
import {
  ConversionStatus,
  FileKind,
  ResourceStatus,
} from '../src/modules/resources/enums/resource.enums';
import {
  SignedGetUrlParams,
  SignedUrlResult,
  STORAGE_SERVICE,
  StorageService,
  UploadFromStreamParams,
} from '../src/modules/storage/interfaces/storage-service.interface';
import { Subscription } from '../src/modules/subscriptions/entities/subscription.entity';
import { SubscriptionStatus } from '../src/modules/subscriptions/enums/subscription-status.enum';
import { SubscriptionsService } from '../src/modules/subscriptions/services/subscriptions.service';
import { User } from '../src/modules/users/entities/user.entity';

class InMemorySubStorageService implements StorageService {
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
    const buf = this.objects.get(key) ?? Buffer.from('stub');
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

describe('Plans & Subscriptions Enforcement (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let subscriptionsService: SubscriptionsService;

  let superAdminToken: string;
  let studentToken: string;
  let studentId: string;

  let facultyId: string;
  let deptId: string;
  let courseId: string;
  let lectureCatId: string;

  const examIds: string[] = [];
  let videoResourceId: string;
  const lectureResourceIds: string[] = [];

  const createdPlanIds: string[] = [];
  let originalDefaultPlanId: string;

  const testRunId = Date.now().toString();
  const superEmail = `super-plan-${testRunId}@ju.edu.et`;
  const studentEmail = `student-plan-${testRunId}@ju.edu.et`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(STORAGE_SERVICE)
      .useValue(new InMemorySubStorageService())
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
        name: `Plan Faculty ${testRunId}`,
      }),
    );
    facultyId = faculty.id;

    const dept = await dataSource.getRepository(Department).save(
      dataSource.getRepository(Department).create({
        name: `Plan Dept ${testRunId}`,
        code: `PD${testRunId.slice(-4)}`,
        facultyId,
      }),
    );
    deptId = dept.id;

    const course = await dataSource.getRepository(Course).save(
      dataSource.getRepository(Course).create({
        name: `Algorithms ${testRunId}`,
        code: `ALG${testRunId.slice(-4)}`,
        departmentId: deptId,
      }),
    );
    courseId = course.id;

    const lectureCat = await dataSource
      .getRepository(Category)
      .createQueryBuilder('cat')
      .where('LOWER(cat.name) = LOWER(:name)', { name: 'Lecture Notes' })
      .getOneOrFail();
    lectureCatId = lectureCat.id;

    const freePlan = await dataSource
      .getRepository(Plan)
      .findOneByOrFail({ isDefault: true });
    originalDefaultPlanId = freePlan.id;

    const superUser = await dataSource.getRepository(User).save(
      dataSource.getRepository(User).create({
        fullName: 'Super Plan Admin',
        email: superEmail,
        passwordHash,
        role: Role.SUPER_ADMIN,
        status: UserStatus.ACTIVE,
      }),
    );

    const regRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Plan Student',
        email: studentEmail,
        password: 'Password123',
        facultyId,
        departmentId: deptId,
      })
      .expect(201);
    studentId = (regRes.body as { user: { id: string } }).user.id;

    const superLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: superEmail, password: 'Password123' })
      .expect(200);
    superAdminToken = (superLogin.body as { accessToken: string }).accessToken;

    const stuLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: studentEmail, password: 'Password123' })
      .expect(200);
    studentToken = (stuLogin.body as { accessToken: string }).accessToken;

    // Create 4 examinations (Free Plan limit is 3)
    const examRepo = dataSource.getRepository(Examination);
    for (let i = 1; i <= 4; i++) {
      const ex: Examination = await examRepo.save(
        examRepo.create({
          title: `Exam ${i} ${testRunId}`,
          facultyId,
          departmentId: deptId,
          courseId,
          year: 2025,
          type: ExaminationType.FINAL,
          fileKind: FileKind.DOCUMENT,
          originalStorageKey: `exams/orig-${i}-${testRunId}.pdf`,
          originalName: `exam-${i}.pdf`,
          originalMimeType: 'application/pdf',
          originalSizeBytes: 1024,
          viewStorageKey: `exams/view-${i}-${testRunId}.pdf`,
          viewMimeType: 'application/pdf',
          viewSizeBytes: 1024,
          conversionStatus: ConversionStatus.NOT_REQUIRED,
          uploaderId: superUser.id,
        }),
      );
      examIds.push(ex.id);
    }

    // Create 1 VIDEO resource (disallowed on Free Plan) + 2 Lecture Notes PDFs
    const resRepo = dataSource.getRepository(Resource);
    const vid: Resource = await resRepo.save(
      resRepo.create({
        title: `Video Lecture ${testRunId}`,
        facultyId,
        departmentId: deptId,
        categoryId: lectureCatId,
        fileKind: FileKind.VIDEO,
        originalStorageKey: `res/vid-${testRunId}.mp4`,
        originalName: 'vid.mp4',
        originalMimeType: 'video/mp4',
        originalSizeBytes: 2048,
        viewStorageKey: `res/vid-${testRunId}.mp4`,
        viewMimeType: 'video/mp4',
        viewSizeBytes: 2048,
        conversionStatus: ConversionStatus.NOT_REQUIRED,
        uploaderId: superUser.id,
        status: ResourceStatus.PUBLISHED,
        publishedAt: new Date(),
      }),
    );
    videoResourceId = vid.id;

    for (let i = 1; i <= 2; i++) {
      const doc: Resource = await resRepo.save(
        resRepo.create({
          title: `Notes ${i} ${testRunId}`,
          facultyId,
          departmentId: deptId,
          categoryId: lectureCatId,
          fileKind: FileKind.DOCUMENT,
          originalStorageKey: `res/doc-${i}-${testRunId}.pdf`,
          originalName: `doc-${i}.pdf`,
          originalMimeType: 'application/pdf',
          originalSizeBytes: 1024,
          viewStorageKey: `res/doc-${i}-${testRunId}.pdf`,
          viewMimeType: 'application/pdf',
          viewSizeBytes: 1024,
          conversionStatus: ConversionStatus.NOT_REQUIRED,
          uploaderId: superUser.id,
          status: ResourceStatus.PUBLISHED,
          publishedAt: new Date(),
        }),
      );
      lectureResourceIds.push(doc.id);
    }
  });

  afterAll(async () => {
    if (dataSource && dataSource.isInitialized) {
      // Restore original default Free Plan if changed during test
      await dataSource.query(
        `UPDATE "plans" SET "is_default" = false WHERE "is_default" = true AND "id" != $1`,
        [originalDefaultPlanId],
      );
      await dataSource.query(
        `UPDATE "plans" SET "is_default" = true WHERE "id" = $1`,
        [originalDefaultPlanId],
      );
      if (createdPlanIds.length > 0) {
        await dataSource.query(
          `UPDATE "subscriptions" SET "plan_id" = $1 WHERE "plan_id" = ANY($2::uuid[])`,
          [originalDefaultPlanId, createdPlanIds],
        );
      }
      await dataSource.query(
        `DELETE FROM "examination_accesses" WHERE "student_id" = $1`,
        [studentId],
      );
      await dataSource.query(
        `DELETE FROM "resource_accesses" WHERE "student_id" = $1`,
        [studentId],
      );
      await dataSource.query(
        `DELETE FROM "subscriptions" WHERE "student_id" = $1`,
        [studentId],
      );
      if (examIds.length > 0) {
        await dataSource.query(
          `DELETE FROM "examinations" WHERE "id" = ANY($1::uuid[])`,
          [examIds],
        );
      }
      await dataSource.query(
        `DELETE FROM "resources" WHERE "id" = ANY($1::uuid[])`,
        [[videoResourceId, ...lectureResourceIds]],
      );
      if (createdPlanIds.length > 0) {
        await dataSource.query(
          `DELETE FROM "plans" WHERE "id" = ANY($1::uuid[]) AND "is_default" = false`,
          [createdPlanIds],
        );
      }
      await dataSource.query(
        `DELETE FROM "refresh_tokens" WHERE "user_id" IN (SELECT id FROM "users" WHERE email IN ($1, $2))`,
        [superEmail, studentEmail],
      );
      await dataSource.query(`DELETE FROM "users" WHERE email IN ($1, $2)`, [
        superEmail,
        studentEmail,
      ]);
      await dataSource.query(`DELETE FROM "courses" WHERE "id" = $1`, [
        courseId,
      ]);
      await dataSource.query(`DELETE FROM "departments" WHERE "id" = $1`, [
        deptId,
      ]);
      await dataSource.query(`DELETE FROM "faculties" WHERE "id" = $1`, [
        facultyId,
      ]);
    }
    if (app) {
      await app.close();
    }
  });

  it('assigns Free Plan on registration, enforces limits, allows reopens, and blocks disallowed types', async () => {
    // Wait briefly for async EventEmitter2 listener or call getStudentSubscription
    const subRes = await request(app.getHttpServer())
      .get('/api/v1/student/subscription')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);

    const subBody = subRes.body as {
      isFreePlan: boolean;
      canPurchase: boolean;
    };
    expect(subBody.isFreePlan).toBe(true);
    expect(subBody.canPurchase).toBe(true);

    // Video is disallowed on Free Plan -> 403 PLAN_NOT_ALLOWED
    const vidDeny = await request(app.getHttpServer())
      .post(`/api/v1/student/resources/${videoResourceId}/access`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(403);
    const vidBody = vidDeny.body as {
      code: string;
      details: { limitType: string };
    };
    expect(vidBody.code).toBe('PLAN_NOT_ALLOWED');
    expect(vidBody.details.limitType).toBe(PlanLimitType.VIDEO);

    // Open Exam 1 and Exam 2 (limit is 3)
    await request(app.getHttpServer())
      .post(`/api/v1/student/examinations/${examIds[0]}/access`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/student/examinations/${examIds[1]}/access`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);

    // Reopening Exam 1 must NOT consume the 3rd slot
    await request(app.getHttpServer())
      .post(`/api/v1/student/examinations/${examIds[0]}/access`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);

    // Concurrency: with 1 slot remaining, parallel access to Exam 3 & Exam 4 lets only 1 through
    const [r3, r4] = await Promise.all([
      request(app.getHttpServer())
        .post(`/api/v1/student/examinations/${examIds[2]}/access`)
        .set('Authorization', `Bearer ${studentToken}`),
      request(app.getHttpServer())
        .post(`/api/v1/student/examinations/${examIds[3]}/access`)
        .set('Authorization', `Bearer ${studentToken}`),
    ]);

    const statuses = [r3.status, r4.status].sort((a, b) => a - b);
    expect(statuses).toEqual([200, 403]);
    const denied = r3.status === 403 ? r3 : r4;
    const deniedBody = denied.body as {
      code: string;
      details: { limitType: string; maxItems: number; used: number };
    };
    expect(deniedBody.code).toBe('PLAN_LIMIT_REACHED');
    expect(deniedBody.details).toEqual({
      limitType: PlanLimitType.EXAMINATION,
      maxItems: 3,
      used: 3,
    });
  });

  it('activates paid plan, resets counts, refuses double purchase (409), handles rollback & expiry fallback', async () => {
    // Super Admin creates a paid plan
    const paidPlanRes = await request(app.getHttpServer())
      .post('/api/v1/plans')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: `Pro Monthly ${testRunId}`,
        description: 'Unlimited exams and videos',
        price: 199.5,
        durationDays: 30,
        limits: [
          {
            limitType: PlanLimitType.EXAMINATION,
            canAccess: true,
            maxItems: null,
          },
          { limitType: PlanLimitType.VIDEO, canAccess: true, maxItems: 5 },
          {
            limitType: PlanLimitType.LECTURE_NOTES,
            canAccess: true,
            maxItems: 10,
          },
        ],
      })
      .expect(201);
    const paidPlanId = (paidPlanRes.body as { id: string }).id;
    createdPlanIds.push(paidPlanId);

    // Rolled-back transaction activation leaves nothing behind
    await expect(
      dataSource.transaction(async (manager) => {
        await subscriptionsService.activate(
          { studentId, planId: paidPlanId },
          manager,
        );
        throw new Error('Force rollback');
      }),
    ).rejects.toThrow('Force rollback');

    const stillFree = await request(app.getHttpServer())
      .get('/api/v1/student/subscription')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);
    const stillFreeBody = stillFree.body as { isFreePlan: boolean };
    expect(stillFreeBody.isFreePlan).toBe(true);

    // Real activation succeeds
    const paidSub = await subscriptionsService.activate({
      studentId,
      planId: paidPlanId,
    });
    expect(paidSub.status).toBe(SubscriptionStatus.ACTIVE);

    // Buying a second plan while active gives 409
    await expect(
      subscriptionsService.assertCanPurchase(studentId, paidPlanId),
    ).rejects.toThrow();

    // Paid plan unlocks VIDEO and resets Examination count!
    await request(app.getHttpServer())
      .post(`/api/v1/student/resources/${videoResourceId}/access`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/student/examinations/${examIds[3]}/access`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);

    // Simulate expiry without running the cron job -> immediate fallback to Free Plan
    await dataSource
      .getRepository(Subscription)
      .update({ id: paidSub.id }, { expiresAt: new Date(Date.now() - 1000) });

    const backToFreeVid = await request(app.getHttpServer())
      .post(`/api/v1/student/resources/${videoResourceId}/access`)
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(403);
    expect((backToFreeVid.body as { code: string }).code).toBe(
      'PLAN_NOT_ALLOWED',
    );
  });

  it('enforces default-plan & deletion rules (409) and make-default migration', async () => {
    // Default Free Plan cannot be deactivated or deleted
    await request(app.getHttpServer())
      .post(`/api/v1/plans/${originalDefaultPlanId}/deactivate`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(409);

    await request(app.getHttpServer())
      .delete(`/api/v1/plans/${originalDefaultPlanId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(409);

    // Plan with subscriptions cannot be deleted (409), but can be deactivated
    const paidPlanId = createdPlanIds[0];
    await request(app.getHttpServer())
      .delete(`/api/v1/plans/${paidPlanId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(409);

    await request(app.getHttpServer())
      .post(`/api/v1/plans/${paidPlanId}/deactivate`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(200);

    // Create an alternate zero-price plan and make it default
    const altFreeRes = await request(app.getHttpServer())
      .post('/api/v1/plans')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: `Alt Free ${testRunId}`,
        price: 0,
        durationDays: 1,
      })
      .expect(201);
    const altFreeId = (altFreeRes.body as { id: string }).id;
    createdPlanIds.push(altFreeId);

    await request(app.getHttpServer())
      .post(`/api/v1/plans/${altFreeId}/make-default`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(200);

    const subView = await request(app.getHttpServer())
      .get('/api/v1/student/subscription')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);
    const subViewBody = subView.body as { planId: string; isFreePlan: boolean };
    expect(subViewBody.planId).toBe(altFreeId);
    expect(subViewBody.isFreePlan).toBe(true);
  });
});
