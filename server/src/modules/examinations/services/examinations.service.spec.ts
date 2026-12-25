import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Role } from '../../../common/constants/roles.enum';
import { UserStatus } from '../../../common/constants/user-status.enum';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { Course } from '../../academic/entities/course.entity';
import { AcademicScopeService } from '../../academic/services/academic-scope.service';
import { ConversionService } from '../../resources/services/conversion.service';
import { FileValidationService } from '../../resources/services/file-validation.service';
import { STORAGE_SERVICE } from '../../storage/interfaces/storage-service.interface';
import { ExaminationAccess } from '../entities/examination-access.entity';
import { Examination } from '../entities/examination.entity';
import { ExaminationType } from '../enums/examination-type.enum';
import { EXAMINATION_ACCESS_POLICY } from '../policies/examination-access.policy';
import { ExaminationsService } from './examinations.service';

describe('ExaminationsService', () => {
  let service: ExaminationsService;
  let coursesRepo: { findOne: jest.Mock };
  let scopeService: {
    resolveDepartmentForCourseMutation: jest.Mock;
    resolveCourseListScope: jest.Mock;
  };

  const admin: AuthenticatedUser = {
    id: 'adm-1',
    email: 'adm@ju.edu.et',
    fullName: 'Admin',
    role: Role.ADMIN,
    status: UserStatus.ACTIVE,
    facultyId: 'fac-1',
    departmentId: null,
  };

  beforeEach(async () => {
    coursesRepo = { findOne: jest.fn() };
    scopeService = {
      resolveDepartmentForCourseMutation: jest.fn(),
      resolveCourseListScope: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExaminationsService,
        { provide: getRepositoryToken(Examination), useValue: {} },
        { provide: getRepositoryToken(ExaminationAccess), useValue: {} },
        { provide: getRepositoryToken(Course), useValue: coursesRepo },
        { provide: AcademicScopeService, useValue: scopeService },
        { provide: FileValidationService, useValue: {} },
        {
          provide: ConversionService,
          useValue: { registerTarget: jest.fn() },
        },
        { provide: STORAGE_SERVICE, useValue: {} },
        { provide: EXAMINATION_ACCESS_POLICY, useValue: {} },
      ],
    }).compile();

    service = module.get(ExaminationsService);
  });

  it('rejects create when department belongs to another faculty (403)', async () => {
    scopeService.resolveDepartmentForCourseMutation.mockRejectedValue(
      new ForbiddenException('Out of faculty scope'),
    );

    await expect(
      service.create(
        admin,
        {
          title: 'Midterm',
          departmentId: 'dept-other',
          courseId: 'course-1',
          year: 2025,
          type: ExaminationType.MIDTERM,
        },
        {} as Express.Multer.File,
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects create when course does not belong to the selected department (400)', async () => {
    scopeService.resolveDepartmentForCourseMutation.mockResolvedValue({
      id: 'dept-1',
      facultyId: 'fac-1',
    });
    coursesRepo.findOne.mockResolvedValue({
      id: 'course-other',
      departmentId: 'dept-2',
    });

    await expect(
      service.create(
        admin,
        {
          title: 'Midterm',
          departmentId: 'dept-1',
          courseId: 'course-other',
          year: 2025,
          type: ExaminationType.MIDTERM,
        },
        {} as Express.Multer.File,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
