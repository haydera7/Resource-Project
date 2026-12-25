import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { DevicePlatform } from '../enums/notification.enums';
export declare class DeviceToken extends BaseEntity {
    userId: string;
    user: User;
    token: string;
    platform: DevicePlatform;
    lastSeenAt: Date;
    revokedAt: Date | null;
}
