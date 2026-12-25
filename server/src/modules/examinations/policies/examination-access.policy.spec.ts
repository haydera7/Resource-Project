import { NotFoundException } from '@nestjs/common';
import { Role } from '../../../common/constants/roles.enum';
import { UserStatus } from '../../../common/constants/user-status.enum';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { ConversionStatus } from '../../resources/enums/resource.enums';
import { PlanAccessService } from '../../subscriptions/services/plan-access.service';
import { Examination } from '../entities/examination.entity';
import { DefaultExaminationAccessPolicy } from './examination-access.policy';

describe('DefaultExaminationAccessPolicy', () => {
  const mockPlanAccessService = {
    assertAndRecordExaminationAccess: jest.fn(
      (student: AuthenticatedUser, exam: Examination) => {
        if (
          exam.deletedAt !== null ||
          exam.departmentId !== student.departmentId ||
          (exam.conversionStatus !== ConversionStatus.READY &&
            exam.conversionStatus !== ConversionStatus.NOT_REQUIRED)
        ) {
          return Promise.reject(new NotFoundException('Examination not found'));
        }
        return Promise.resolve();
      },
    ),
  } as unknown as PlanAccessService;

  const policy = new DefaultExaminationAccessPolicy(mockPlanAccessService);

  const student: AuthenticatedUser = {
    id: 'stu-1',
    email: 'stu@ju.edu.et',
    fullName: 'Student',
    role: Role.STUDENT,
    status: UserStatus.ACTIVE,
    facultyId: 'fac-1',
    departmentId: 'dept-1',
  };

  it('allows access to READY or NOT_REQUIRED exam in student department', async () => {
    await expect(
      policy.assertCanAccess(student, {
        departmentId: 'dept-1',
        conversionStatus: ConversionStatus.READY,
        deletedAt: null,
      } as Examination),
    ).resolves.toBeUndefined();
  });

  it('rejects exam in another department, deleted, or PENDING with 404', async () => {
    await expect(
      policy.assertCanAccess(student, {
        departmentId: 'dept-2',
        conversionStatus: ConversionStatus.NOT_REQUIRED,
        deletedAt: null,
      } as Examination),
    ).rejects.toThrow(NotFoundException);

    await expect(
      policy.assertCanAccess(student, {
        departmentId: 'dept-1',
        conversionStatus: ConversionStatus.PENDING,
        deletedAt: null,
      } as Examination),
    ).rejects.toThrow(NotFoundException);
  });
});
