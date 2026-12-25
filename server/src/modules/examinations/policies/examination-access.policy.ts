import { Injectable } from '@nestjs/common';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PlanAccessService } from '../../subscriptions/services/plan-access.service';
import { Examination } from '../entities/examination.entity';

export const EXAMINATION_ACCESS_POLICY = Symbol('EXAMINATION_ACCESS_POLICY');

export interface ExaminationAccessPolicy {
  assertCanAccess(
    student: AuthenticatedUser,
    examination: Examination,
  ): Promise<void>;
}

/**
 * Plan-enforced access policy for student examination delivery (FR-EXM-06).
 */
@Injectable()
export class DefaultExaminationAccessPolicy implements ExaminationAccessPolicy {
  constructor(private readonly planAccessService: PlanAccessService) {}

  assertCanAccess(
    student: AuthenticatedUser,
    examination: Examination,
  ): Promise<void> {
    return this.planAccessService.assertAndRecordExaminationAccess(
      student,
      examination,
    );
  }
}
