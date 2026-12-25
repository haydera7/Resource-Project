import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Role } from '../../common/constants/roles.enum';
import { UserStatus } from '../../common/constants/user-status.enum';
import { hashSecret } from '../../common/helpers/password.helper';
import { Department } from '../academic/entities/department.entity';
import { Faculty } from '../academic/entities/faculty.entity';
import { User } from '../users/entities/user.entity';
import { AuthService } from './auth.service';
import { PasswordResetCode } from './entities/password-reset-code.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { STUDENT_REGISTERED_EVENT } from './events/student-registered.event';
import { MAIL_SERVICE } from './interfaces/mail-service.interface';

function createMockRepo() {
  return {
    findOne: jest.fn(),
    exists: jest.fn(),
    create: jest.fn((dto: Record<string, unknown>) => ({
      id: 'generated-id',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...dto,
    })),
    save: jest.fn((entity: Record<string, unknown>) =>
      Promise.resolve({
        id: 'generated-id',
        createdAt: new Date(),
        updatedAt: new Date(),
        ...entity,
      }),
    ),
    update: jest.fn(() => Promise.resolve({ affected: 1 })),
  };
}

describe('AuthService', () => {
  let service: AuthService;
  let usersRepo: ReturnType<typeof createMockRepo>;
  let refreshRepo: ReturnType<typeof createMockRepo>;
  let resetRepo: ReturnType<typeof createMockRepo>;
  let facultiesRepo: ReturnType<typeof createMockRepo>;
  let departmentsRepo: ReturnType<typeof createMockRepo>;
  let jwtService: { signAsync: jest.Mock; verifyAsync: jest.Mock };
  let eventEmitter: { emit: jest.Mock };

  beforeEach(async () => {
    usersRepo = createMockRepo();
    refreshRepo = createMockRepo();
    resetRepo = createMockRepo();
    facultiesRepo = createMockRepo();
    departmentsRepo = createMockRepo();

    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
      verifyAsync: jest.fn(),
    };

    eventEmitter = {
      emit: jest.fn(),
    };

    const configValues: Record<string, string> = {
      'jwt.accessSecret': 'test-access-secret-minimum-32-chars!!',
      'jwt.accessExpiresIn': '15m',
      'jwt.refreshSecret': 'test-refresh-secret-minimum-32-chars!',
      'jwt.refreshExpiresIn': '7d',
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: usersRepo },
        { provide: getRepositoryToken(RefreshToken), useValue: refreshRepo },
        {
          provide: getRepositoryToken(PasswordResetCode),
          useValue: resetRepo,
        },
        { provide: getRepositoryToken(Faculty), useValue: facultiesRepo },
        {
          provide: getRepositoryToken(Department),
          useValue: departmentsRepo,
        },
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest.fn((key: string) => configValues[key]),
          },
        },
        { provide: EventEmitter2, useValue: eventEmitter },
        {
          provide: MAIL_SERVICE,
          useValue: { sendPasswordResetCode: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  describe('register', () => {
    it('registers a student, emits student.registered, and returns tokens', async () => {
      usersRepo.findOne.mockResolvedValue(null);
      facultiesRepo.exists.mockResolvedValue(true);
      departmentsRepo.findOne.mockResolvedValue({
        id: 'dept-1',
        facultyId: 'fac-1',
      });

      const result = await service.register({
        fullName: 'Abebe Bikila',
        email: 'Abebe@ju.edu.et',
        password: 'Password1',
        facultyId: 'fac-1',
        departmentId: 'dept-1',
      });

      expect(result.accessToken).toBe('signed-jwt-token');
      expect(result.user.email).toBe('abebe@ju.edu.et');
      expect(result.user.role).toBe(Role.STUDENT);
      expect(eventEmitter.emit).toHaveBeenCalledWith(
        STUDENT_REGISTERED_EVENT,
        expect.objectContaining({
          facultyId: 'fac-1',
          departmentId: 'dept-1',
        }),
      );
    });

    it('rejects registration when department does not belong to faculty', async () => {
      usersRepo.findOne.mockResolvedValue(null);
      facultiesRepo.exists.mockResolvedValue(true);
      departmentsRepo.findOne.mockResolvedValue({
        id: 'dept-1',
        facultyId: 'fac-other',
      });

      await expect(
        service.register({
          fullName: 'Abebe Bikila',
          email: 'abebe@ju.edu.et',
          password: 'Password1',
          facultyId: 'fac-1',
          departmentId: 'dept-1',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('login', () => {
    it('rejects invalid password', async () => {
      const passwordHash = await hashSecret('Correct123');
      usersRepo.findOne.mockResolvedValue({
        id: 'user-1',
        email: 'student@ju.edu.et',
        passwordHash,
        role: Role.STUDENT,
        status: UserStatus.ACTIVE,
        deletedAt: null,
      });

      await expect(
        service.login({
          email: 'student@ju.edu.et',
          password: 'WrongPassword1',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('rejects disabled user even with correct password', async () => {
      const passwordHash = await hashSecret('Correct123');
      usersRepo.findOne.mockResolvedValue({
        id: 'user-1',
        email: 'student@ju.edu.et',
        passwordHash,
        role: Role.STUDENT,
        status: UserStatus.DISABLED,
        deletedAt: null,
      });

      await expect(
        service.login({
          email: 'student@ju.edu.et',
          password: 'Correct123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refresh', () => {
    it('rotates refresh token and revokes the previous token', async () => {
      const rawToken = 'valid-refresh-token';
      const tokenHash = await hashSecret(rawToken);

      jwtService.verifyAsync.mockResolvedValue({
        sub: 'user-1',
        jti: 'tok-1',
        familyId: 'fam-1',
        type: 'refresh',
      });

      const oldRecord = {
        id: 'tok-1',
        userId: 'user-1',
        tokenHash,
        familyId: 'fam-1',
        deviceInfo: 'Android',
        expiresAt: new Date(Date.now() + 60_000),
        revokedAt: null,
        replacedByTokenId: null,
      };
      refreshRepo.findOne.mockResolvedValue(oldRecord);
      usersRepo.findOne.mockResolvedValue({
        id: 'user-1',
        fullName: 'Student',
        email: 'student@ju.edu.et',
        phone: null,
        role: Role.STUDENT,
        status: UserStatus.ACTIVE,
        facultyId: 'fac-1',
        departmentId: 'dept-1',
        deletedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.refresh({ refreshToken: rawToken });

      expect(result.accessToken).toBe('signed-jwt-token');
      expect(oldRecord.revokedAt).not.toBeNull();
      expect(oldRecord.replacedByTokenId).toBeTruthy();
    });

    it('detects refresh token reuse and revokes all user tokens', async () => {
      jwtService.verifyAsync.mockResolvedValue({
        sub: 'user-1',
        jti: 'tok-1',
        familyId: 'fam-1',
        type: 'refresh',
      });

      refreshRepo.findOne.mockResolvedValue({
        id: 'tok-1',
        userId: 'user-1',
        tokenHash: 'hash',
        familyId: 'fam-1',
        expiresAt: new Date(Date.now() + 60_000),
        revokedAt: new Date(Date.now() - 10_000),
      });

      await expect(
        service.refresh({ refreshToken: 'reused-token' }),
      ).rejects.toThrow(UnauthorizedException);

      expect(refreshRepo.update).toHaveBeenCalledTimes(1);
    });
  });

  describe('resetPassword', () => {
    it('rejects expired reset code', async () => {
      usersRepo.findOne.mockResolvedValue({
        id: 'user-1',
        email: 'student@ju.edu.et',
        status: UserStatus.ACTIVE,
        deletedAt: null,
      });

      resetRepo.findOne.mockResolvedValue({
        id: 'code-1',
        userId: 'user-1',
        codeHash: await hashSecret('123456'),
        expiresAt: new Date(Date.now() - 1_000),
        usedAt: null,
        attempts: 0,
      });

      await expect(
        service.resetPassword({
          email: 'student@ju.edu.et',
          code: '123456',
          newPassword: 'NewPassword1',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects when max 5 attempts have been reached', async () => {
      usersRepo.findOne.mockResolvedValue({
        id: 'user-1',
        email: 'student@ju.edu.et',
        status: UserStatus.ACTIVE,
        deletedAt: null,
      });

      resetRepo.findOne.mockResolvedValue({
        id: 'code-1',
        userId: 'user-1',
        codeHash: await hashSecret('123456'),
        expiresAt: new Date(Date.now() + 60_000),
        usedAt: null,
        attempts: 5,
      });

      await expect(
        service.resetPassword({
          email: 'student@ju.edu.et',
          code: '123456',
          newPassword: 'NewPassword1',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('increments attempts on wrong code', async () => {
      usersRepo.findOne.mockResolvedValue({
        id: 'user-1',
        email: 'student@ju.edu.et',
        status: UserStatus.ACTIVE,
        deletedAt: null,
      });

      const codeRecord = {
        id: 'code-1',
        userId: 'user-1',
        codeHash: await hashSecret('123456'),
        expiresAt: new Date(Date.now() + 60_000),
        usedAt: null,
        attempts: 2,
      };
      resetRepo.findOne.mockResolvedValue(codeRecord);

      await expect(
        service.resetPassword({
          email: 'student@ju.edu.et',
          code: '999999',
          newPassword: 'NewPassword1',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(codeRecord.attempts).toBe(3);
      expect(resetRepo.save).toHaveBeenCalledWith(codeRecord);
    });
  });
});
