import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
export declare class PasswordResetCode extends BaseEntity {
    userId: string;
    user: User;
    codeHash: string;
    expiresAt: Date;
    usedAt: Date | null;
    attempts: number;
}
