import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PlanAccessService } from '../../subscriptions/services/plan-access.service';
import { Resource } from '../entities/resource.entity';
export declare const RESOURCE_ACCESS_POLICY: unique symbol;
export interface ResourceAccessPolicy {
    assertCanAccess(student: AuthenticatedUser, resource: Resource): Promise<void>;
}
export declare class DefaultResourceAccessPolicy implements ResourceAccessPolicy {
    private readonly planAccessService;
    constructor(planAccessService: PlanAccessService);
    assertCanAccess(student: AuthenticatedUser, resource: Resource): Promise<void>;
}
