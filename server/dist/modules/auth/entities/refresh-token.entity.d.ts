import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
export declare class RefreshToken extends BaseEntity {
    userId: string;
    user: User;
    tokenHash: string;
    familyId: string;
    deviceInfo: string | null;
    expiresAt: Date;
    revokedAt: Date | null;
    replacedByTokenId: string | null;
}
