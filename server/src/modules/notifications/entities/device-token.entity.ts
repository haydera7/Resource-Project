import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { DevicePlatform } from '../enums/notification.enums';

@Entity('device_tokens')
@Index('uq_device_tokens_token', ['token'], { unique: true })
@Index('idx_device_tokens_user_active', ['userId', 'revokedAt'])
export class DeviceToken extends BaseEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'varchar', length: 512, unique: true })
  token!: string;

  @Column({
    type: 'enum',
    enum: DevicePlatform,
    enumName: 'device_platform_enum',
    default: DevicePlatform.ANDROID,
  })
  platform!: DevicePlatform;

  @Column({ name: 'last_seen_at', type: 'timestamptz' })
  lastSeenAt!: Date;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt!: Date | null;
}
