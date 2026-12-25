import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Department } from '../../academic/entities/department.entity';
import { Faculty } from '../../academic/entities/faculty.entity';
import { User } from '../../users/entities/user.entity';
import {
  ConversionStatus,
  FileKind,
  ResourceStatus,
} from '../enums/resource.enums';
import { Category } from './category.entity';

@Entity('resources')
@Index('idx_resources_department_id', ['departmentId'])
@Index('idx_resources_category_id', ['categoryId'])
@Index('idx_resources_status', ['status'])
@Index('idx_resources_conversion_status', ['conversionStatus'])
export class Resource extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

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

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId!: string;

  @ManyToOne(() => Category, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category!: Category;

  @Column({ type: 'smallint', nullable: true })
  semester!: number | null;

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

  @Column({
    type: 'enum',
    enum: ResourceStatus,
    enumName: 'resource_status_enum',
    default: ResourceStatus.DRAFT,
  })
  status!: ResourceStatus;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt!: Date | null;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt!: Date | null;
}
