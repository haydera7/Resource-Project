import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { User } from '../../users/entities/user.entity';
import { Resource } from './resource.entity';

@Entity('resource_accesses')
@Index(
  'uq_resource_accesses_student_resource_sub',
  ['studentId', 'resourceId', 'subscriptionId'],
  {
    unique: true,
    where: '"subscription_id" IS NOT NULL',
  },
)
export class ResourceAccess extends BaseEntity {
  @Column({ name: 'student_id', type: 'uuid' })
  studentId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'student_id' })
  student!: User;

  @Column({ name: 'resource_id', type: 'uuid' })
  resourceId!: string;

  @ManyToOne(() => Resource, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'resource_id' })
  resource!: Resource;

  @Column({ name: 'subscription_id', type: 'uuid', nullable: true })
  subscriptionId!: string | null;

  @ManyToOne(() => Subscription, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'subscription_id' })
  subscription!: Subscription | null;

  @Column({ name: 'first_accessed_at', type: 'timestamptz' })
  firstAccessedAt!: Date;

  @Column({ name: 'last_accessed_at', type: 'timestamptz', nullable: true })
  lastAccessedAt!: Date | null;

  @Column({ name: 'access_count', type: 'int', default: 1 })
  accessCount!: number;
}
