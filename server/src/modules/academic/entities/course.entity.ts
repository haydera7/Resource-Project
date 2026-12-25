import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Department } from './department.entity';

@Entity('courses')
@Index('idx_courses_department_id', ['departmentId'])
export class Course extends BaseEntity {
  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'varchar', length: 30 })
  code!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'department_id', type: 'uuid' })
  departmentId!: string;

  @ManyToOne(() => Department, (department) => department.courses, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'department_id' })
  department!: Department;
}
