import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Course } from '../../academic/entities/course.entity';
import { Department } from '../../academic/entities/department.entity';
import { Faculty } from '../../academic/entities/faculty.entity';
import {
  ConversionStatus,
  FileKind,
} from '../../resources/enums/resource.enums';
import { User } from '../../users/entities/user.entity';
import { ExaminationType } from '../enums/examination-type.enum';

@Entity('examinations')
@Index('idx_examinations_department_year', ['departmentId', 'year'])
@Index('idx_examinations_course_year', ['courseId', 'year'])
@Index('idx_examinations_type', ['type'])
export class Examination extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ name: 'faculty_id', type: 'uuid' })
  facultyId!: string;

  @ManyToOne(() => Faculty, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'faculty_id' })
  faculty!: Faculty;

  @Column({ name: 'department_id', type: 'uuid' })
  departmentId!: string;

  @ManyToOne(() => Department, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'department_id' })
  department!: Department;

  @Column({ name: 'course_id', type: 'uuid' })
  courseId!: string;

  @ManyToOne(() => Course, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'course_id' })
  course!: Course;

  @Column({ type: 'int' })
  year!: number;

  @Column({ type: 'smallint', nullable: true })
  semester!: number | null;

  @Column({
    type: 'enum',
    enum: ExaminationType,
    enumName: 'examination_type_enum',
  })
  type!: ExaminationType;

  @Column({
    name: 'file_kind',
    type: 'enum',
    enum: FileKind,
    enumName: 'resource_file_kind_enum',
  })
  fileKind!: FileKind;

  @Column({ name: 'original_storage_key', type: 'varchar', length: 500 })
  originalStorageKey!: string;

  @Column({ name: 'original_name', type: 'varchar', length: 255 })
  originalName!: string;

  @Column({ name: 'original_mime_type', type: 'varchar', length: 150 })
  originalMimeType!: string;

  @Column({ name: 'original_size_bytes', type: 'bigint' })
  originalSizeBytes!: string;

  @Column({
    name: 'view_storage_key',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  viewStorageKey!: string | null;

  @Column({
    name: 'view_mime_type',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  viewMimeType!: string | null;

  @Column({ name: 'view_size_bytes', type: 'bigint', nullable: true })
  viewSizeBytes!: string | null;

  @Column({
    name: 'conversion_status',
    type: 'enum',
    enum: ConversionStatus,
    enumName: 'resource_conversion_status_enum',
    default: ConversionStatus.NOT_REQUIRED,
  })
  conversionStatus!: ConversionStatus;

  @Column({ name: 'conversion_error', type: 'text', nullable: true })
  conversionError!: string | null;

  @Column({ name: 'conversion_attempts', type: 'int', default: 0 })
  conversionAttempts!: number;

  @Column({ name: 'uploader_id', type: 'uuid' })
  uploaderId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'uploader_id' })
  uploader!: User;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt!: Date | null;
}
