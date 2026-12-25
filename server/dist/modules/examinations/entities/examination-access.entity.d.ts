import { BaseEntity } from '../../../common/entities/base.entity';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { User } from '../../users/entities/user.entity';
import { Examination } from './examination.entity';
export declare class ExaminationAccess extends BaseEntity {
    studentId: string;
    student: User;
    examinationId: string;
    examination: Examination;
    subscriptionId: string | null;
    subscription: Subscription | null;
    firstAccessedAt: Date;
    lastAccessedAt: Date | null;
    accessCount: number;
}
