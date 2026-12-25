import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { PlanLimit } from './plan-limit.entity';

@Entity('plans')
export class Plan extends BaseEntity {
  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    default: '0.00',
  })
  price!: string;

  @Column({ type: 'varchar', length: 10, default: 'ETB' })
  currency!: string;

  @Column({ name: 'duration_days', type: 'int', nullable: true })
  durationDays!: number | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault!: boolean;

  @OneToMany(() => PlanLimit, (limit) => limit.plan, { cascade: false })
  limits!: PlanLimit[];
}
