import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Role } from '../../../common/constants/roles.enum';
import { UserStatus } from '../../../common/constants/user-status.enum';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { Course } from '../entities/course.entity';
import { Department } from '../entities/department.entity';
import { AcademicScopeService } from './academic-scope.service';

describe('AcademicScopeService', () => {
  let service: AcademicScopeService;
  let deptRepo: { findOne: jest.Mock };
  let courseRepo: { findOne: jest.Mock };

  const superAdmin: AuthenticatedUser = {
    id: 'sa-1',
    email: 'sa@ju.edu.et',
    fullName: 'Super Admin',
    role: Role.SUPER_ADMIN,
    status: UserStatus.ACTIVE,
    facultyId: null,
    departmentId: null,
  };

  const adminFac1: AuthenticatedUser = {
    id: 'adm-1',
    email: 'adm1@ju.edu.et',
    fullName: 'Admin 1',
    role: Role.ADMIN,
    status: UserStatus.ACTIVE,
    facultyId: 'fac-1',
    departmentId: null,
  };

  const studentDept1: AuthenticatedUser = {
    id: 'stu-1',
    email: 'stu1@ju.edu.et',
    fullName: 'Student 1',
    role: Role.STUDENT,
    status: UserStatus.ACTIVE,
    facultyId: 'fac-1',
    departmentId: 'dept-1',
  };

  beforeEach(async () => {
    deptRepo = { findOne: jest.fn() };
    courseRepo = { findOne: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AcademicScopeService,
        { provide: getRepositoryToken(Department), useValue: deptRepo },
        { provide: getRepositoryToken(Course), useValue: courseRepo },
      ],
    }).compile();

    service = module.get(AcademicScopeService);
  });

  describe('resolveFacultyFilter', () => {
    it('allows SUPER_ADMIN to filter by any faculty or none', () => {
      expect(
        service.resolveFacultyFilter(superAdmin, undefined),
      ).toBeUndefined();
      expect(service.resolveFacultyFilter(superAdmin, 'fac-2')).toBe('fac-2');
    });

    it('forces ADMIN to own faculty and rejects other faculty with 403', () => {
      expect(service.resolveFacultyFilter(adminFac1, undefined)).toBe('fac-1');
      expect(service.resolveFacultyFilter(adminFac1, 'fac-1')).toBe('fac-1');
      expect(() => service.resolveFacultyFilter(adminFac1, 'fac-2')).toThrow(
        ForbiddenException,
      );
    });
  });

  describe('resolveFacultyForCreate', () => {
    it('forces ADMIN to own faculty and rejects mismatch with 403', () => {
      expect(service.resolveFacultyForCreate(adminFac1, undefined)).toBe(
        'fac-1',
      );
      expect(() => service.resolveFacultyForCreate(adminFac1, 'fac-2')).toThrow(
        ForbiddenException,
      );
    });
  });

  describe('resolveDepartmentAccess', () => {
    it('returns 404 when ADMIN accesses a department in another faculty', async () => {
      deptRepo.findOne.mockResolvedValue({
        id: 'dept-2',
        facultyId: 'fac-2',
      });

      await expect(
        service.resolveDepartmentAccess(adminFac1, 'dept-2'),
      ).rejects.toThrow(NotFoundException);
    });

    it('allows SUPER_ADMIN to access any existing department', async () => {
      deptRepo.findOne.mockResolvedValue({
        id: 'dept-2',
        facultyId: 'fac-2',
      });

      const dept = await service.resolveDepartmentAccess(superAdmin, 'dept-2');
      expect(dept.id).toBe('dept-2');
    });
  });

  describe('resolveCourseListScope', () => {
    it('restricts STUDENT to own department and rejects other departmentId with 403', async () => {
      await expect(
        service.resolveCourseListScope(studentDept1, undefined),
      ).resolves.toEqual({ departmentId: 'dept-1' });

      await expect(
        service.resolveCourseListScope(studentDept1, 'dept-2'),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
