import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { PlanLimitType } from '../../plans/enums/plan-limit-type.enum';

@Entity('categories')
export class Category extends BaseEntity {
  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'is_system', type: 'boolean', default: false })
  isSystem!: boolean;

  @Column({
    name: 'plan_limit_type',
    type: 'enum',
    enum: PlanLimitType,
    enumName: 'plan_limit_type_enum',
    nullable: true,
  })
  planLimitType!: PlanLimitType | null;
}
