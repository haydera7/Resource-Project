import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../../users/entities/user.entity';
import { Course } from '../entities/course.entity';
import { Department } from '../entities/department.entity';
import { DeletionGuardService } from './deletion-guard.service';

describe('DeletionGuardService', () => {
  let service: DeletionGuardService;
  let deptRepo: { count: jest.Mock };
  let courseRepo: { count: jest.Mock };
  let userRepo: { count: jest.Mock };

  beforeEach(async () => {
    deptRepo = { count: jest.fn().mockResolvedValue(0) };
    courseRepo = { count: jest.fn().mockResolvedValue(0) };
    userRepo = { count: jest.fn().mockResolvedValue(0) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeletionGuardService,
        { provide: getRepositoryToken(Department), useValue: deptRepo },
        { provide: getRepositoryToken(Course), useValue: courseRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get(DeletionGuardService);
    service.onModuleInit();
  });

  it('allows deletion when no dependents exist', async () => {
    await expect(
      service.assertCanDelete('faculty', 'fac-1'),
    ).resolves.toBeUndefined();
  });

  it('throws ConflictException naming dependents when faculty has departments', async () => {
    deptRepo.count.mockResolvedValue(2);
    userRepo.count.mockResolvedValue(3);

    await expect(service.assertCanDelete('faculty', 'fac-1')).rejects.toThrow(
      ConflictException,
    );

    await expect(service.assertCanDelete('faculty', 'fac-1')).rejects.toThrow(
      /2 department\(s\), 3 user\(s\)/,
    );
  });

  it('supports dynamically registered checkers from later modules', async () => {
    service.registerChecker({
      entityType: 'course',
      check: () => Promise.resolve({ label: 'resource(s)', count: 4 }),
    });

    await expect(service.assertCanDelete('course', 'course-1')).rejects.toThrow(
      /4 resource\(s\)/,
    );
  });
});
