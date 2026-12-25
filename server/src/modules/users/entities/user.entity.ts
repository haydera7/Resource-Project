import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { Role } from '../../../common/constants/roles.enum';
import { UserStatus } from '../../../common/constants/user-status.enum';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Department } from '../../academic/entities/department.entity';
import { Faculty } from '../../academic/entities/faculty.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ name: 'full_name', type: 'varchar', length: 150 })
  fullName!: string;

  @Index('uq_users_email', { unique: true })
  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone!: string | null;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash!: string;

  @Column({ type: 'enum', enum: Role, enumName: 'user_role_enum' })
  role!: Role;

  @Column({
    type: 'enum',
    enum: UserStatus,
    enumName: 'user_status_enum',
    default: UserStatus.ACTIVE,
  })
  status!: UserStatus;

  @Column({ name: 'faculty_id', type: 'uuid', nullable: true })
  facultyId!: string | null;

  @ManyToOne(() => Faculty, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'faculty_id' })
  faculty!: Faculty | null;

  @Column({ name: 'department_id', type: 'uuid', nullable: true })
  departmentId!: string | null;

  @ManyToOne(() => Department, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'department_id' })
  department!: Department | null;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt!: Date | null;
}
