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

describe('Academic Module: Faculties, Departments & Courses (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  let superAdminToken: string;
  let adminFac1Token: string;
  let studentDept1Token: string;

  let fac1: Faculty;
  let fac2: Faculty;
  let dept1InFac1: Department;
  let deptInFac2: Department;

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

    const facRepo = dataSource.getRepository(Faculty);
    const deptRepo = dataSource.getRepository(Department);
    const userRepo = dataSource.getRepository(User);

    fac1 = await facRepo.save(
      facRepo.create({ name: `E2E-Aca-Fac1-${Date.now()}` }),
    );
    fac2 = await facRepo.save(
      facRepo.create({ name: `E2E-Aca-Fac2-${Date.now()}` }),
    );

    dept1InFac1 = await deptRepo.save(
      deptRepo.create({
        name: 'E2E Dept One',
        code: 'ED1',
        facultyId: fac1.id,
      }),
    );
    deptInFac2 = await deptRepo.save(
      deptRepo.create({
        name: 'E2E Dept Two',
        code: 'ED2',
        facultyId: fac2.id,
      }),
    );

    const pwdHash = await hashSecret('TestPass123');
    const ts = Date.now();

    await userRepo.save(
      userRepo.create({
        fullName: 'E2E Super Admin',
        email: `e2e-aca-sa-${ts}@ju.edu.et`,
        passwordHash: pwdHash,
        role: Role.SUPER_ADMIN,
        status: UserStatus.ACTIVE,
      }),
    );

    await userRepo.save(
      userRepo.create({
        fullName: 'E2E Admin Fac1',
        email: `e2e-aca-adm-${ts}@ju.edu.et`,
        passwordHash: pwdHash,
        role: Role.ADMIN,
        status: UserStatus.ACTIVE,
        facultyId: fac1.id,
      }),
    );

    await userRepo.save(
      userRepo.create({
        fullName: 'E2E Student Dept1',
        email: `e2e-aca-stu-${ts}@ju.edu.et`,
        passwordHash: pwdHash,
        role: Role.STUDENT,
        status: UserStatus.ACTIVE,
        facultyId: fac1.id,
        departmentId: dept1InFac1.id,
      }),
    );

    const login = async (email: string) => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email, password: 'TestPass123' })
        .expect(200);
      return (res.body as { accessToken: string }).accessToken;
    };

    superAdminToken = await login(`e2e-aca-sa-${ts}@ju.edu.et`);
    adminFac1Token = await login(`e2e-aca-adm-${ts}@ju.edu.et`);
    studentDept1Token = await login(`e2e-aca-stu-${ts}@ju.edu.et`);
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.query(
        `DELETE FROM courses WHERE department_id IN ($1, $2)`,
        [dept1InFac1.id, deptInFac2.id],
      );
      await dataSource.query(
        `DELETE FROM refresh_tokens WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e-aca-%')`,
      );
      await dataSource.query(`DELETE FROM users WHERE email LIKE 'e2e-aca-%'`);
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

  it('enforces faculty scope on department create, list, move, and cross-faculty lookup', async () => {
    // ADMIN creates department in own faculty -> 201
    const createOwnRes = await request(app.getHttpServer())
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${adminFac1Token}`)
      .send({ name: 'E2E Own Dept', code: 'EOD', facultyId: fac1.id })
      .expect(201);

    const ownDeptId = (createOwnRes.body as { id: string }).id;

    // Duplicate name (case-insensitive) in same faculty -> 409
    await request(app.getHttpServer())
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${adminFac1Token}`)
      .send({ name: 'e2e own dept', code: 'EOD2', facultyId: fac1.id })
      .expect(409);

    // Duplicate code in same faculty -> 409
    await request(app.getHttpServer())
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${adminFac1Token}`)
      .send({ name: 'E2E Another Name', code: 'eod', facultyId: fac1.id })
      .expect(409);

    // ADMIN creating department in another faculty -> 403
    await request(app.getHttpServer())
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${adminFac1Token}`)
      .send({ name: 'Illegal Dept', facultyId: fac2.id })
      .expect(403);

    // ADMIN moving own department to another faculty -> 403
    await request(app.getHttpServer())
      .patch(`/api/v1/departments/${ownDeptId}`)
      .set('Authorization', `Bearer ${adminFac1Token}`)
      .send({ facultyId: fac2.id })
      .expect(403);

    // ADMIN listing with another facultyId -> 403
    await request(app.getHttpServer())
      .get(`/api/v1/departments?facultyId=${fac2.id}`)
      .set('Authorization', `Bearer ${adminFac1Token}`)
      .expect(403);

    // ADMIN probing department in another faculty -> 404 (prevents enumeration)
    await request(app.getHttpServer())
      .get(`/api/v1/departments/${deptInFac2.id}`)
      .set('Authorization', `Bearer ${adminFac1Token}`)
      .expect(404);
  });

  it('blocks SUPER_ADMIN from deleting a faculty that has departments (409) and rejects duplicate faculty names (409)', async () => {
    await request(app.getHttpServer())
      .delete(`/api/v1/faculties/${fac1.id}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(409);

    await request(app.getHttpServer())
      .post('/api/v1/faculties')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ name: fac1.name.toLowerCase() })
      .expect(409);
  });

  it('allows STUDENT to read own department courses (200) and rejects another department (403)', async () => {
    // ADMIN creates a course in dept1InFac1 -> 201
    await request(app.getHttpServer())
      .post('/api/v1/courses')
      .set('Authorization', `Bearer ${adminFac1Token}`)
      .send({
        name: 'Algorithms',
        code: 'ALG101',
        departmentId: dept1InFac1.id,
      })
      .expect(201);

    // Duplicate course code (case-insensitive) in same department -> 409
    await request(app.getHttpServer())
      .post('/api/v1/courses')
      .set('Authorization', `Bearer ${adminFac1Token}`)
      .send({
        name: 'Algorithms II',
        code: 'alg101',
        departmentId: dept1InFac1.id,
      })
      .expect(409);

    // STUDENT reads own department courses -> 200
    const ownCourses = await request(app.getHttpServer())
      .get(`/api/v1/courses?departmentId=${dept1InFac1.id}`)
      .set('Authorization', `Bearer ${studentDept1Token}`)
      .expect(200);

    expect((ownCourses.body as { data: unknown[] }).data.length).toBe(1);

    // STUDENT requests another department's courses -> 403
    await request(app.getHttpServer())
      .get(`/api/v1/courses?departmentId=${deptInFac2.id}`)
      .set('Authorization', `Bearer ${studentDept1Token}`)
      .expect(403);
  });
});
