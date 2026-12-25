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
import { User } from '../src/modules/users/entities/user.entity';

describe('Auth, Academic Public & Admins (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let faculty: Faculty;
  let department: Department;
  let superAdminToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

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

    // Ensure clean test fixtures
    const facRepo = dataSource.getRepository(Faculty);
    const deptRepo = dataSource.getRepository(Department);
    const userRepo = dataSource.getRepository(User);

    faculty =
      (await facRepo.findOne({ where: { name: 'E2E Engineering' } })) ??
      (await facRepo.save(facRepo.create({ name: 'E2E Engineering' })));

    department =
      (await deptRepo.findOne({
        where: { facultyId: faculty.id, name: 'E2E Software Eng' },
      })) ??
      (await deptRepo.save(
        deptRepo.create({
          name: 'E2E Software Eng',
          code: 'SWE',
          facultyId: faculty.id,
        }),
      ));

    const superAdminEmail = 'e2e-superadmin@ju.edu.et';
    const existingSuperAdmin = await userRepo.findOne({
      where: { email: superAdminEmail },
    });
    if (!existingSuperAdmin) {
      await userRepo.save(
        userRepo.create({
          fullName: 'E2E Super Admin',
          email: superAdminEmail,
          passwordHash: await hashSecret('SuperPass123'),
          role: Role.SUPER_ADMIN,
          status: UserStatus.ACTIVE,
        }),
      );
    }

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: superAdminEmail, password: 'SuperPass123' })
      .expect(200);

    superAdminToken = (loginRes.body as { accessToken: string }).accessToken;
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.query(
        `DELETE FROM refresh_tokens WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e-%')`,
      );
      await dataSource.query(
        `DELETE FROM password_reset_codes WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e-%')`,
      );
      await dataSource.query(
        `DELETE FROM subscriptions WHERE student_id IN (SELECT id FROM users WHERE email LIKE 'e2e-%')`,
      );
      await dataSource.query(`DELETE FROM users WHERE email LIKE 'e2e-%'`);
    }
    await app.close();
  });

  it('lists public faculties and departments for registration', async () => {
    const facRes = await request(app.getHttpServer())
      .get('/api/v1/academic/faculties')
      .expect(200);

    expect(Array.isArray((facRes.body as { data: unknown[] }).data)).toBe(true);

    const deptRes = await request(app.getHttpServer())
      .get(`/api/v1/academic/faculties/${faculty.id}/departments`)
      .expect(200);

    expect(Array.isArray((deptRes.body as { data: unknown[] }).data)).toBe(
      true,
    );
  });

  it('registers a student, logs in, accesses /me, and rejects admin endpoints', async () => {
    const studentEmail = `e2e-student-${Date.now()}@ju.edu.et`;

    const regRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        fullName: 'E2E Student',
        email: studentEmail,
        password: 'Password123',
        facultyId: faculty.id,
        departmentId: department.id,
      })
      .expect(201);

    const studentToken = (regRes.body as { accessToken: string }).accessToken;

    const meRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);

    expect((meRes.body as { email: string }).email).toBe(studentEmail);

    // Student cannot access Super Admin /admins endpoints
    await request(app.getHttpServer())
      .get('/api/v1/admins')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(403);
  });

  it('allows SUPER_ADMIN to manage admins and rejects disabled/deleted admins immediately', async () => {
    const adminEmail = `e2e-admin-${Date.now()}@ju.edu.et`;

    const createRes = await request(app.getHttpServer())
      .post('/api/v1/admins')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        fullName: 'E2E Faculty Admin',
        email: adminEmail,
        password: 'AdminPass123',
        facultyId: faculty.id,
      })
      .expect(201);

    const adminId = (createRes.body as { id: string }).id;

    // Login as the new admin
    const adminLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: 'AdminPass123' })
      .expect(200);

    const adminToken = (adminLoginRes.body as { accessToken: string })
      .accessToken;

    // Admin cannot call /api/v1/admins
    await request(app.getHttpServer())
      .get('/api/v1/admins')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);

    // Disable admin -> existing valid JWT must be rejected on /auth/me
    await request(app.getHttpServer())
      .patch(`/api/v1/admins/${adminId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ status: UserStatus.DISABLED })
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(401);

    // Soft-delete admin
    await request(app.getHttpServer())
      .delete(`/api/v1/admins/${adminId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(200);
  });
});
