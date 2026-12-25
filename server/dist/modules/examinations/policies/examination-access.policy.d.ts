import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PlanAccessService } from '../../subscriptions/services/plan-access.service';
import { Examination } from '../entities/examination.entity';
export declare const EXAMINATION_ACCESS_POLICY: unique symbol;
export interface ExaminationAccessPolicy {
    assertCanAccess(student: AuthenticatedUser, examination: Examination): Promise<void>;
}
export declare class DefaultExaminationAccessPolicy implements ExaminationAccessPolicy {
    private readonly planAccessService;
    constructor(planAccessService: PlanAccessService);
    assertCanAccess(student: AuthenticatedUser, examination: Examination): Promise<void>;
}
