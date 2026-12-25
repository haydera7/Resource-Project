import { BaseEntity } from '../../../common/entities/base.entity';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { User } from '../../users/entities/user.entity';
import { Resource } from './resource.entity';
export declare class ResourceAccess extends BaseEntity {
    studentId: string;
    student: User;
    resourceId: string;
    resource: Resource;
    subscriptionId: string | null;
    subscription: Subscription | null;
    firstAccessedAt: Date;
    lastAccessedAt: Date | null;
    accessCount: number;
}
