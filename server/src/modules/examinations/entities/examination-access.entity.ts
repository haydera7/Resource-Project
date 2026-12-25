import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { User } from '../../users/entities/user.entity';
import { Examination } from './examination.entity';

@Entity('examination_accesses')
@Index(
  'uq_examination_accesses_student_exam_sub',
  ['studentId', 'examinationId', 'subscriptionId'],
  {
    unique: true,
    where: '"subscription_id" IS NOT NULL',
  },
)
export class ExaminationAccess extends BaseEntity {
  @Column({ name: 'student_id', type: 'uuid' })
  studentId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'student_id' })
  student!: User;

  @Column({ name: 'examination_id', type: 'uuid' })
  examinationId!: string;

  @ManyToOne(() => Examination, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'examination_id' })
  examination!: Examination;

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
