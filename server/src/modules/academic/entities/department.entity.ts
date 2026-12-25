import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Course } from './course.entity';
import { Faculty } from './faculty.entity';

@Entity('departments')
@Index('uq_departments_faculty_name', ['facultyId', 'name'], { unique: true })
export class Department extends BaseEntity {
  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  code!: string | null;

  @Column({ name: 'faculty_id', type: 'uuid' })
  facultyId!: string;

  @ManyToOne(() => Faculty, (faculty) => faculty.departments, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'faculty_id' })
  faculty!: Faculty;

  @OneToMany(() => Course, (course) => course.department)
  courses!: Course[];
}
