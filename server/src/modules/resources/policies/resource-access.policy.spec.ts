import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Role } from '../../../common/constants/roles.enum';
import { UserStatus } from '../../../common/constants/user-status.enum';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PlanAccessService } from '../../subscriptions/services/plan-access.service';
import { Resource } from '../entities/resource.entity';
import { ConversionStatus, ResourceStatus } from '../enums/resource.enums';
import { DefaultResourceAccessPolicy } from './resource-access.policy';

describe('DefaultResourceAccessPolicy', () => {
  const mockPlanAccessService = {
    assertAndRecordResourceAccess: jest.fn(
      (student: AuthenticatedUser, resource: Resource) => {
        if (
          resource.deletedAt !== null ||
          resource.status !== ResourceStatus.PUBLISHED ||
          resource.departmentId !== student.departmentId
        ) {
          return Promise.reject(new NotFoundException('Resource not found'));
        }
        if (
          resource.conversionStatus !== ConversionStatus.READY &&
          resource.conversionStatus !== ConversionStatus.NOT_REQUIRED
        ) {
          return Promise.reject(
            new ForbiddenException('Resource is not ready for viewing'),
          );
        }
        return Promise.resolve();
      },
    ),
  } as unknown as PlanAccessService;

  const policy = new DefaultResourceAccessPolicy(mockPlanAccessService);

  const student: AuthenticatedUser = {
    id: 'stu-1',
    email: 'stu@ju.edu.et',
    fullName: 'Student',
    role: Role.STUDENT,
    status: UserStatus.ACTIVE,
    facultyId: 'fac-1',
    departmentId: 'dept-1',
  };

  it('allows access to published ready resource in student department', async () => {
    await expect(
      policy.assertCanAccess(student, {
        departmentId: 'dept-1',
        status: ResourceStatus.PUBLISHED,
        conversionStatus: ConversionStatus.READY,
        deletedAt: null,
      } as Resource),
    ).resolves.toBeUndefined();
  });

  it('throws NotFoundException for draft or other-department resource', async () => {
    await expect(
      policy.assertCanAccess(student, {
        departmentId: 'dept-1',
        status: ResourceStatus.DRAFT,
        conversionStatus: ConversionStatus.NOT_REQUIRED,
        deletedAt: null,
      } as Resource),
    ).rejects.toThrow(NotFoundException);

    await expect(
      policy.assertCanAccess(student, {
        departmentId: 'dept-2',
        status: ResourceStatus.PUBLISHED,
        conversionStatus: ConversionStatus.NOT_REQUIRED,
        deletedAt: null,
      } as Resource),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws ForbiddenException when conversion is not READY', async () => {
    await expect(
      policy.assertCanAccess(student, {
        departmentId: 'dept-1',
        status: ResourceStatus.PUBLISHED,
        conversionStatus: ConversionStatus.PENDING,
        deletedAt: null,
      } as Resource),
    ).rejects.toThrow(ForbiddenException);
  });
});
