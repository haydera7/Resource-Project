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
import { ExaminationAccess } from '../src/modules/examinations/entities/examination-access.entity';
import { Category } from '../src/modules/resources/entities/category.entity';
import { ConversionStatus } from '../src/modules/resources/enums/resource.enums';
import {
  ConversionService,
  ConversionTargetAdapter,
} from '../src/modules/resources/services/conversion.service';
import {
  SignedGetUrlParams,
  SignedUrlResult,
  STORAGE_SERVICE,
  StorageService,
  UploadFromStreamParams,
} from '../src/modules/storage/interfaces/storage-service.interface';
import { User } from '../src/modules/users/entities/user.entity';

class InMemoryExamStorageService implements StorageService {
  readonly objects = new Map<string, Buffer>();
  readonly issuedUrls = new Map<string, { key: string; expiresAt: number }>();
  ttlMs = 5000;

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
    const expiresAt = new Date(Date.now() + this.ttlMs);
    const url = `https://signed.local/${encodeURIComponent(params.key)}?exp=${expiresAt.getTime()}`;
    this.issuedUrls.set(url, {
      key: params.key,
      expiresAt: expiresAt.getTime(),
    });
    return Promise.resolve({ url, expiresAt });
  }

  fetchSigned(url: string): { status: number } {
    const entry = this.issuedUrls.get(url);
    if (!entry || Date.now() > entry.expiresAt) {
      return { status: 403 };
    }
    return this.objects.has(entry.key) ? { status: 200 } : { status: 404 };
  }

  exists(key: string): Promise<boolean> {
    return Promise.resolve(this.objects.has(key));
  }
}

describe('Examinations (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let memoryStorage: InMemoryExamStorageService;

  let fac1: Faculty;
  let fac2: Faculty;
  let dept1: Department;
  let dept2: Department;
  let course1: Course;
  let course2: Course;
  let admin1Token: string;
  let student1Token: string;
  let student1Id: string;

  beforeAll(async () => {
    memoryStorage = new InMemoryExamStorageService();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(STORAGE_SERVICE)
      .useValue(memoryStorage)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1', { exclude: ['health'] });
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

    const conversionService = app.get(ConversionService);
    jest
      .spyOn(conversionService, 'convertTarget')
      .mockImplementation(
        async (target: ConversionTargetAdapter, job: { id: string }) => {
          const viewKey = `${target.viewKeyPrefix}/${job.id}.pdf`;
          const pdfBytes = Buffer.from('%PDF-1.7\n%converted-exam');
          await memoryStorage.uploadFromStream({
            key: viewKey,
            stream: Readable.from(pdfBytes),
            contentType: 'application/pdf',
            contentLength: pdfBytes.length,
          });
          await target.markReady(job.id, viewKey, pdfBytes.length);
        },
      );

    const facRepo = dataSource.getRepository(Faculty);
    const deptRepo = dataSource.getRepository(Department);
    const courseRepo = dataSource.getRepository(Course);
    const userRepo = dataSource.getRepository(User);

    const ts = Date.now();
    fac1 = await facRepo.save(facRepo.create({ name: `E2E-Exm-Fac1-${ts}` }));
    fac2 = await facRepo.save(facRepo.create({ name: `E2E-Exm-Fac2-${ts}` }));
    dept1 = await deptRepo.save(
      deptRepo.create({ name: 'E2E Exam Dept 1', facultyId: fac1.id }),
    );
    dept2 = await deptRepo.save(
      deptRepo.create({ name: 'E2E Exam Dept 2', facultyId: fac2.id }),
    );
    course1 = await courseRepo.save(
      courseRepo.create({
        name: 'Operating Systems',
        code: `OS${ts % 1000}`,
        departmentId: dept1.id,
      }),
    );
    course2 = await courseRepo.save(
      courseRepo.create({
        name: 'Organic Chemistry',
        code: `CH${ts % 1000}`,
        departmentId: dept2.id,
      }),
    );

    const pwdHash = await hashSecret('TestPass123');
    await userRepo.save(
      userRepo.create({
        fullName: 'E2E Exam Admin',
        email: `e2e-exm-adm-${ts}@ju.edu.et`,
        passwordHash: pwdHash,
        role: Role.ADMIN,
        status: UserStatus.ACTIVE,
        facultyId: fac1.id,
      }),
    );

    const student = await userRepo.save(
      userRepo.create({
        fullName: 'E2E Exam Student',
        email: `e2e-exm-stu-${ts}@ju.edu.et`,
        passwordHash: pwdHash,
        role: Role.STUDENT,
        status: UserStatus.ACTIVE,
        facultyId: fac1.id,
        departmentId: dept1.id,
      }),
    );
    student1Id = student.id;

    const login = async (email: string) => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email, password: 'TestPass123' })
        .expect(200);
      return (res.body as { accessToken: string }).accessToken;
    };

    admin1Token = await login(`e2e-exm-adm-${ts}@ju.edu.et`);
    student1Token = await login(`e2e-exm-stu-${ts}@ju.edu.et`);
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.query(
        `DELETE FROM examination_accesses WHERE student_id = $1`,
        [student1Id],
      );
      await dataSource.query(
        `DELETE FROM examinations WHERE faculty_id IN ($1, $2)`,
        [fac1.id, fac2.id],
      );
      await dataSource.query(
        `DELETE FROM courses WHERE department_id IN ($1, $2)`,
        [dept1.id, dept2.id],
      );
      await dataSource.query(
        `DELETE FROM refresh_tokens WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e-exm-%')`,
      );
      await dataSource.query(
        `DELETE FROM subscriptions WHERE student_id IN (SELECT id FROM users WHERE email LIKE 'e2e-exm-%')`,
      );
      await dataSource.query(`DELETE FROM users WHERE email LIKE 'e2e-exm-%'`);
      await dataSource.query(
        `DELETE FROM departments WHERE faculty_id IN ($1, $2)`,
        [fac1.id, fac2.id],
      );
      await dataSource.query(`DELETE FROM faculties WHERE id IN ($1, $2)`, [
        fac1.id,
        fac2.id,
      ]);
    }
    await app.close();
  });

  it('handles exam upload, conversion, year/course browsing, signed URL expiry, access counts, course 409, and deactivated category', async () => {
    const validDocxBytes = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);
    const validPdfBytes = Buffer.from('%PDF-1.7\n%exam-in-other-dept');

    // ADMIN cannot upload exam to another faculty -> 403
    await request(app.getHttpServer())
      .post('/api/v1/examinations')
      .set('Authorization', `Bearer ${admin1Token}`)
      .field('title', 'Forbidden Exam')
      .field('departmentId', dept2.id)
      .field('courseId', course2.id)
      .field('year', '2025')
      .field('type', 'FINAL')
      .attach('file', validDocxBytes, {
        filename: 'exam.docx',
        contentType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      })
      .expect(403);

    // ADMIN uploads DOCX exam to own faculty -> 201 (PENDING)
    const uploadRes = await request(app.getHttpServer())
      .post('/api/v1/examinations')
      .set('Authorization', `Bearer ${admin1Token}`)
      .field('title', 'OS Final 2025')
      .field('departmentId', dept1.id)
      .field('courseId', course1.id)
      .field('year', '2025')
      .field('type', 'FINAL')
      .field('semester', '2')
      .attach('file', validDocxBytes, {
        filename: 'os-final.docx',
        contentType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      })
      .expect(201);

    const examId = (uploadRes.body as { id: string }).id;
    expect(
      (uploadRes.body as { conversionStatus: string }).conversionStatus,
    ).toBe(ConversionStatus.PENDING);

    // Student gets 404 before conversion is READY
    await request(app.getHttpServer())
      .get(`/api/v1/student/examinations/${examId}`)
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(404);

    // Run conversion -> READY
    await app.get(ConversionService).processPendingBatch();

    // Student browses years & courses in own department only
    const yearsRes = await request(app.getHttpServer())
      .get('/api/v1/student/examinations/years')
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(200);
    expect(yearsRes.body).toEqual([{ year: 2025, count: 1 }]);

    const coursesRes = await request(app.getHttpServer())
      .get('/api/v1/student/examinations/years/2025/courses')
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(200);
    expect((coursesRes.body as Array<{ courseId: string }>)[0].courseId).toBe(
      course1.id,
    );

    // Search & filter list
    const listRes = await request(app.getHttpServer())
      .get('/api/v1/student/examinations?year=2025&type=FINAL&search=Operating')
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(200);
    const items = (listRes.body as { data: Array<Record<string, unknown>> })
      .data;
    expect(items.length).toBe(1);
    expect(items[0]).not.toHaveProperty('originalStorageKey');

    // Signed URL & ExaminationAccess tracking
    memoryStorage.ttlMs = 80;
    const accessRes = await request(app.getHttpServer())
      .post(`/api/v1/student/examinations/${examId}/access`)
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(200);

    const signedUrl = (accessRes.body as { url: string }).url;
    expect(memoryStorage.fetchSigned(signedUrl).status).toBe(200);

    await request(app.getHttpServer())
      .post(`/api/v1/student/examinations/${examId}/access`)
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(200);

    const accessRow = await dataSource
      .getRepository(ExaminationAccess)
      .findOneByOrFail({ studentId: student1Id, examinationId: examId });
    expect(accessRow.accessCount).toBe(2);

    await new Promise((r) => setTimeout(r, 120));
    expect(memoryStorage.fetchSigned(signedUrl).status).toBe(403);

    // Course with examinations cannot be deleted -> 409
    await request(app.getHttpServer())
      .delete(`/api/v1/courses/${course1.id}`)
      .set('Authorization', `Bearer ${admin1Token}`)
      .expect(409);

    // Deactivated "Previous Examinations" category is not in GET /categories for ADMIN
    // and cannot be chosen for new resources (400)
    const prevExamsCat = await dataSource
      .getRepository(Category)
      .findOneBy({ name: 'Previous Examinations' });

    if (prevExamsCat) {
      const catList = await request(app.getHttpServer())
        .get('/api/v1/categories')
        .set('Authorization', `Bearer ${admin1Token}`)
        .expect(200);
      const catIds = (catList.body as { data: Array<{ id: string }> }).data.map(
        (c) => c.id,
      );
      expect(catIds).not.toContain(prevExamsCat.id);

      await request(app.getHttpServer())
        .post('/api/v1/resources')
        .set('Authorization', `Bearer ${admin1Token}`)
        .field('title', 'Should Fail Inactive Category')
        .field('departmentId', dept1.id)
        .field('categoryId', prevExamsCat.id)
        .attach('file', validPdfBytes, {
          filename: 'paper.pdf',
          contentType: 'application/pdf',
        })
        .expect(400);
    }
  });
});
