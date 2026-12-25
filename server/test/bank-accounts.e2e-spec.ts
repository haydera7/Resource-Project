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
import { DeletionGuardService } from '../src/modules/academic/deletion/deletion-guard.service';
import { Department } from '../src/modules/academic/entities/department.entity';
import { Faculty } from '../src/modules/academic/entities/faculty.entity';
import { BankAccountAuditAction } from '../src/modules/bank-accounts/enums/bank-account.enums';
import { BankAccountsService } from '../src/modules/bank-accounts/services/bank-accounts.service';
import { User } from '../src/modules/users/entities/user.entity';

describe('BankAccounts (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let bankAccountsService: BankAccountsService;
  let deletionGuard: DeletionGuardService;

  let superToken: string;
  let adminToken: string;
  let studentToken: string;

  let facultyId: string;
  let deptId: string;

  const createdAccountIds: string[] = [];
  const runId = Date.now().toString();
  const superEmail = `e2e-bnk-super-${runId}@ju.edu.et`;
  const adminEmail = `e2e-bnk-admin-${runId}@ju.edu.et`;
  const studentEmail = `e2e-bnk-stu-${runId}@ju.edu.et`;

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
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    dataSource = app.get(DataSource);
    bankAccountsService = app.get(BankAccountsService);
    deletionGuard = app.get(DeletionGuardService);

    const passwordHash = await hashSecret('Password123');

    const faculty = await dataSource.getRepository(Faculty).save(
      dataSource.getRepository(Faculty).create({
        name: `Bank Faculty ${runId}`,
      }),
    );
    facultyId = faculty.id;

    const dept = await dataSource.getRepository(Department).save(
      dataSource.getRepository(Department).create({
        name: `Bank Dept ${runId}`,
        code: `BD${runId.slice(-4)}`,
        facultyId,
      }),
    );
    deptId = dept.id;

    await dataSource.getRepository(User).save([
      dataSource.getRepository(User).create({
        fullName: 'Bank Super Admin',
        email: superEmail,
        passwordHash,
        role: Role.SUPER_ADMIN,
        status: UserStatus.ACTIVE,
      }),
      dataSource.getRepository(User).create({
        fullName: 'Bank Faculty Admin',
        email: adminEmail,
        passwordHash,
        role: Role.ADMIN,
        status: UserStatus.ACTIVE,
        facultyId,
      }),
    ]);

    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Bank Student',
        email: studentEmail,
        password: 'Password123',
        facultyId,
        departmentId: deptId,
      })
      .expect(201);

    const sLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: superEmail, password: 'Password123' })
      .expect(200);
    superToken = (sLogin.body as { accessToken: string }).accessToken;

    const aLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: 'Password123' })
      .expect(200);
    adminToken = (aLogin.body as { accessToken: string }).accessToken;

    const stuLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: studentEmail, password: 'Password123' })
      .expect(200);
    studentToken = (stuLogin.body as { accessToken: string }).accessToken;
  });

  afterAll(async () => {
    if (dataSource && dataSource.isInitialized) {
      if (createdAccountIds.length > 0) {
        await dataSource.query(
          `DELETE FROM "bank_account_audit_logs" WHERE "bank_account_id" = ANY($1::uuid[])`,
          [createdAccountIds],
        );
        await dataSource.query(
          `DELETE FROM "bank_accounts" WHERE "id" = ANY($1::uuid[])`,
          [createdAccountIds],
        );
      }
      await dataSource.query(
        `DELETE FROM "refresh_tokens" WHERE "user_id" IN (SELECT id FROM "users" WHERE email IN ($1, $2, $3))`,
        [superEmail, adminEmail, studentEmail],
      );
      await dataSource.query(
        `DELETE FROM "subscriptions" WHERE "student_id" IN (SELECT id FROM "users" WHERE email = $1)`,
        [studentEmail],
      );
      await dataSource.query(
        `DELETE FROM "users" WHERE email IN ($1, $2, $3)`,
        [superEmail, adminEmail, studentEmail],
      );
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

  it('enforces SUPER_ADMIN-only management, student active list, duplicate checks, audit log, and deletion guard', async () => {
    // ADMIN and STUDENT get 403 on management endpoints
    await request(app.getHttpServer())
      .get('/api/v1/bank-accounts')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .post('/api/v1/bank-accounts')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        bankName: 'CBE',
        holderName: 'JU',
        accountNumber: '10001234',
        type: 'BANK',
      })
      .expect(403);

    // SUPER_ADMIN creates an account
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/bank-accounts')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        bankName: `Commercial Bank ${runId}`,
        holderName: 'Jimma University SRMS',
        accountNumber: '1000-0000-9999',
        type: 'BANK',
        instructions: 'Include student ID',
      })
      .expect(201);

    const accId = (createRes.body as { id: string }).id;
    createdAccountIds.push(accId);

    // Duplicate (institution + number) rejected even with different casing/spacing
    await request(app.getHttpServer())
      .post('/api/v1/bank-accounts')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        bankName: `  commercial   bank  ${runId} `,
        holderName: 'Another Holder',
        accountNumber: '1000-0000-9999',
        type: 'BANK',
      })
      .expect(409);

    // Student sees active account without institutionKey
    const stuList1 = await request(app.getHttpServer())
      .get('/api/v1/student/bank-accounts')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);

    expect(stuList1.headers['cache-control']).toContain('no-store');
    const foundStu = (
      stuList1.body as Array<{ id: string; institutionKey?: string }>
    ).find((a) => a.id === accId);
    expect(foundStu).toBeDefined();
    expect(foundStu?.institutionKey).toBeUndefined();

    // Update account
    await request(app.getHttpServer())
      .patch(`/api/v1/bank-accounts/${accId}`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ holderName: 'Jimma University Updated' })
      .expect(200);

    // Deactivate account -> disappears from student list & getActiveForPayment throws 409
    await request(app.getHttpServer())
      .post(`/api/v1/bank-accounts/${accId}/deactivate`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    const stuList2 = await request(app.getHttpServer())
      .get('/api/v1/student/bank-accounts')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);
    expect(
      (stuList2.body as Array<{ id: string }>).some((a) => a.id === accId),
    ).toBe(false);

    await expect(
      bankAccountsService.getActiveForPayment(accId),
    ).rejects.toThrow(/inactive/i);

    // Reactivate account
    await request(app.getHttpServer())
      .post(`/api/v1/bank-accounts/${accId}/activate`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    const activeAcc = await bankAccountsService.getActiveForPayment(accId);
    const snap = bankAccountsService.toSnapshot(activeAcc);
    expect(snap.bankAccountId).toBe(accId);
    expect(snap.holderName).toBe('Jimma University Updated');

    // Audit log has CREATED, UPDATED, DEACTIVATED, ACTIVATED
    const auditRes = await request(app.getHttpServer())
      .get(`/api/v1/bank-accounts/${accId}/audit-log`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    const actions = (
      auditRes.body as { data: Array<{ action: BankAccountAuditAction }> }
    ).data.map((d) => d.action);
    expect(actions).toEqual([
      BankAccountAuditAction.ACTIVATED,
      BankAccountAuditAction.DEACTIVATED,
      BankAccountAuditAction.UPDATED,
      BankAccountAuditAction.CREATED,
    ]);

    // Deletion blocked by registered dependent returns 409
    let blockDelete = true;
    deletionGuard.registerChecker({
      entityType: 'bank_account',
      check: (id: string) =>
        Promise.resolve(
          blockDelete && id === accId
            ? { label: 'pending payment(s)', count: 2 }
            : null,
        ),
    });

    await request(app.getHttpServer())
      .delete(`/api/v1/bank-accounts/${accId}`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(409);

    // Once dependent is cleared, soft delete succeeds and getActiveForPayment throws 404
    blockDelete = false;
    await request(app.getHttpServer())
      .delete(`/api/v1/bank-accounts/${accId}`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);

    await expect(
      bankAccountsService.getActiveForPayment(accId),
    ).rejects.toThrow(/not found/i);
  });
});
