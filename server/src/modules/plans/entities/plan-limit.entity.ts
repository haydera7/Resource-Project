import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { PlanLimitType } from '../enums/plan-limit-type.enum';
import { Plan } from './plan.entity';

@Entity('plan_limits')
@Index('uq_plan_limits_plan_type', ['planId', 'limitType'], { unique: true })
export class PlanLimit extends BaseEntity {
  @Column({ name: 'plan_id', type: 'uuid' })
  planId!: string;

  @ManyToOne(() => Plan, (plan) => plan.limits, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'plan_id' })
  plan!: Plan;

  @Column({
    name: 'limit_type',
    type: 'enum',
    enum: PlanLimitType,
    enumName: 'plan_limit_type_enum',
  })
  limitType!: PlanLimitType;

  @Column({ name: 'can_access', type: 'boolean', default: false })
  canAccess!: boolean;

  @Column({ name: 'max_items', type: 'int', nullable: true })
  maxItems!: number | null;
}
