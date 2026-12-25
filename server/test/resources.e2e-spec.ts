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
import { Department } from '../src/modules/academic/entities/department.entity';
import { Faculty } from '../src/modules/academic/entities/faculty.entity';
import { Category } from '../src/modules/resources/entities/category.entity';
import { ResourceAccess } from '../src/modules/resources/entities/resource-access.entity';
import { Resource } from '../src/modules/resources/entities/resource.entity';
import { ConversionStatus } from '../src/modules/resources/enums/resource.enums';
import { ConversionService } from '../src/modules/resources/services/conversion.service';
import {
  SignedGetUrlParams,
  SignedUrlResult,
  STORAGE_SERVICE,
  StorageService,
  UploadFromStreamParams,
} from '../src/modules/storage/interfaces/storage-service.interface';
import { User } from '../src/modules/users/entities/user.entity';

class InMemoryStorageService implements StorageService {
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

  fetchSigned(url: string): { status: number; body?: Buffer } {
    const entry = this.issuedUrls.get(url);
    if (!entry || Date.now() > entry.expiresAt) {
      return { status: 403 };
    }
    const body = this.objects.get(entry.key);
    return body ? { status: 200, body } : { status: 404 };
  }

  exists(key: string): Promise<boolean> {
    return Promise.resolve(this.objects.has(key));
  }
}

describe('Resources & Categories (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let memoryStorage: InMemoryStorageService;

  let fac1: Faculty;
  let fac2: Faculty;
  let dept1: Department;
  let dept2: Department;
  let category: Category;
  let adminToken: string;
  let student1Token: string;
  let student1Id: string;

  beforeAll(async () => {
    memoryStorage = new InMemoryStorageService();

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

    // Deterministic conversion stub for DOCX -> PDF without requiring host soffice
    const conversionService = app.get(ConversionService);
    jest
      .spyOn(conversionService, 'convertResource')
      .mockImplementation(async (resource: Resource) => {
        const viewKey = `resources/view/${resource.id}.pdf`;
        const pdfBytes = Buffer.from('%PDF-1.7\n%converted');
        await memoryStorage.uploadFromStream({
          key: viewKey,
          stream: Readable.from(pdfBytes),
          contentType: 'application/pdf',
          contentLength: pdfBytes.length,
        });
        await dataSource.getRepository(Resource).update(
          { id: resource.id },
          {
            viewStorageKey: viewKey,
            viewMimeType: 'application/pdf',
            viewSizeBytes: String(pdfBytes.length),
            conversionStatus: ConversionStatus.READY,
            conversionError: null,
          },
        );
      });

    const facRepo = dataSource.getRepository(Faculty);
    const deptRepo = dataSource.getRepository(Department);
    const catRepo = dataSource.getRepository(Category);
    const userRepo = dataSource.getRepository(User);

    const ts = Date.now();
    fac1 = await facRepo.save(facRepo.create({ name: `E2E-Res-Fac1-${ts}` }));
    fac2 = await facRepo.save(facRepo.create({ name: `E2E-Res-Fac2-${ts}` }));
    dept1 = await deptRepo.save(
      deptRepo.create({ name: 'E2E Res Dept 1', facultyId: fac1.id }),
    );
    dept2 = await deptRepo.save(
      deptRepo.create({ name: 'E2E Res Dept 2', facultyId: fac2.id }),
    );
    category = await catRepo.save(
      catRepo.create({ name: `E2E Cat ${ts}`, isActive: true }),
    );

    const pwdHash = await hashSecret('TestPass123');
    await userRepo.save(
      userRepo.create({
        fullName: 'E2E Res Admin',
        email: `e2e-res-adm-${ts}@ju.edu.et`,
        passwordHash: pwdHash,
        role: Role.ADMIN,
        status: UserStatus.ACTIVE,
        facultyId: fac1.id,
      }),
    );

    const student = await userRepo.save(
      userRepo.create({
        fullName: 'E2E Res Student',
        email: `e2e-res-stu-${ts}@ju.edu.et`,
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

    adminToken = await login(`e2e-res-adm-${ts}@ju.edu.et`);
    student1Token = await login(`e2e-res-stu-${ts}@ju.edu.et`);
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.query(
        `DELETE FROM resource_accesses WHERE student_id = $1`,
        [student1Id],
      );
      await dataSource.query(
        `DELETE FROM resources WHERE faculty_id IN ($1, $2)`,
        [fac1.id, fac2.id],
      );
      await dataSource.query(`DELETE FROM categories WHERE id = $1`, [
        category.id,
      ]);
      await dataSource.query(
        `DELETE FROM refresh_tokens WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e-res-%')`,
      );
      await dataSource.query(
        `DELETE FROM subscriptions WHERE student_id IN (SELECT id FROM users WHERE email LIKE 'e2e-res-%')`,
      );
      await dataSource.query(`DELETE FROM users WHERE email LIKE 'e2e-res-%'`);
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

  it('handles DOCX upload, conversion, publish gating, student isolation, expiry, and access count', async () => {
    const validDocxBytes = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);

    // ADMIN cannot upload to another faculty's department -> 403
    await request(app.getHttpServer())
      .post('/api/v1/resources')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('title', 'Forbidden Upload')
      .field('departmentId', dept2.id)
      .field('categoryId', category.id)
      .attach('file', validDocxBytes, {
        filename: 'notes.docx',
        contentType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      })
      .expect(403);

    // ADMIN uploads DOCX to own faculty -> 201 (PENDING conversion, DRAFT)
    const uploadRes = await request(app.getHttpServer())
      .post('/api/v1/resources')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('title', 'Lecture 1 Notes')
      .field('departmentId', dept1.id)
      .field('categoryId', category.id)
      .attach('file', validDocxBytes, {
        filename: 'lecture1.docx',
        contentType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      })
      .expect(201);

    const resourceId = (uploadRes.body as { id: string }).id;
    expect(
      (uploadRes.body as { conversionStatus: string }).conversionStatus,
    ).toBe(ConversionStatus.PENDING);
    expect(uploadRes.body).not.toHaveProperty('originalStorageKey');

    // Publish blocked before conversion is READY -> 400
    await request(app.getHttpServer())
      .patch(`/api/v1/resources/${resourceId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'PUBLISHED' })
      .expect(400);

    // Student cannot see DRAFT resource -> 404
    await request(app.getHttpServer())
      .get(`/api/v1/student/resources/${resourceId}`)
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(404);

    // Run conversion batch -> READY
    await app.get(ConversionService).processPendingBatch();

    // Now publish succeeds -> 200
    await request(app.getHttpServer())
      .patch(`/api/v1/resources/${resourceId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'PUBLISHED' })
      .expect(200);

    // Student lists resources -> sees published resource without storage keys
    const listRes = await request(app.getHttpServer())
      .get('/api/v1/student/resources')
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(200);

    const listed = (listRes.body as { data: Array<Record<string, unknown>> })
      .data;
    expect(listed.length).toBe(1);
    expect(listed[0]).not.toHaveProperty('originalStorageKey');
    expect(listed[0]).not.toHaveProperty('viewStorageKey');

    // Department with resource cannot be deleted -> 409
    await request(app.getHttpServer())
      .delete(`/api/v1/departments/${dept1.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(409);

    // Student accesses resource twice -> accessCount increments to 2
    memoryStorage.ttlMs = 80;
    const access1 = await request(app.getHttpServer())
      .post(`/api/v1/student/resources/${resourceId}/access`)
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(200);

    const signedUrl = (access1.body as { url: string }).url;
    expect(memoryStorage.fetchSigned(signedUrl).status).toBe(200);

    await request(app.getHttpServer())
      .post(`/api/v1/student/resources/${resourceId}/access`)
      .set('Authorization', `Bearer ${student1Token}`)
      .expect(200);

    const accessRow = await dataSource
      .getRepository(ResourceAccess)
      .findOneByOrFail({ studentId: student1Id, resourceId });
    expect(accessRow.accessCount).toBe(2);

    // Wait past signed URL expiry -> signed URL fails (403)
    await new Promise((r) => setTimeout(r, 120));
    expect(memoryStorage.fetchSigned(signedUrl).status).toBe(403);
  });
});
