import { Injectable } from '@nestjs/common';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PlanAccessService } from '../../subscriptions/services/plan-access.service';
import { Resource } from '../entities/resource.entity';

export const RESOURCE_ACCESS_POLICY = Symbol('RESOURCE_ACCESS_POLICY');

export interface ResourceAccessPolicy {
  assertCanAccess(
    student: AuthenticatedUser,
    resource: Resource,
  ): Promise<void>;
}

/**
 * Plan-enforced access policy for student resource delivery (FR-RES-09).
 */
@Injectable()
export class DefaultResourceAccessPolicy implements ResourceAccessPolicy {
  constructor(private readonly planAccessService: PlanAccessService) {}

  assertCanAccess(
    student: AuthenticatedUser,
    resource: Resource,
  ): Promise<void> {
    return this.planAccessService.assertAndRecordResourceAccess(
      student,
      resource,
    );
  }
}
