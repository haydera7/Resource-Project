import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import {
  ConversionStatus,
  FileKind,
} from '../../resources/enums/resource.enums';
import { ExaminationType } from '../enums/examination-type.enum';

export class CreateExaminationDto {
  @ApiProperty({ example: 'Algorithms Final Exam 2025' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  departmentId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  courseId!: string;

  @ApiProperty({ example: 2025, minimum: 1900, maximum: 2100 })
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year!: number;

  @ApiProperty({ enum: ExaminationType })
  @IsEnum(ExaminationType)
  type!: ExaminationType;

  @ApiPropertyOptional({ example: 1, minimum: 1, maximum: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  semester?: number;
}

export class UpdateExaminationDto {
  @ApiPropertyOptional({ example: 'Algorithms Final Exam 2025' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  courseId?: string;

  @ApiPropertyOptional({ example: 2025, minimum: 1900, maximum: 2100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({ enum: ExaminationType })
  @IsOptional()
  @IsEnum(ExaminationType)
  type?: ExaminationType;

  @ApiPropertyOptional({ example: 1, minimum: 1, maximum: 12, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  semester?: number | null;
}

export class ListAdminExaminationsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Search by title, course name, or course code',
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  courseId?: string;

  @ApiPropertyOptional({ example: 2025, minimum: 1900, maximum: 2100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({ enum: ExaminationType })
  @IsOptional()
  @IsEnum(ExaminationType)
  type?: ExaminationType;

  @ApiPropertyOptional({ example: 1, minimum: 1, maximum: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  semester?: number;

  @ApiPropertyOptional({ enum: ConversionStatus })
  @IsOptional()
  @IsEnum(ConversionStatus)
  conversionStatus?: ConversionStatus;
}

export class ListStudentExaminationsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Search by title, course name, or course code',
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;

  @ApiPropertyOptional({ example: 2025, minimum: 1900, maximum: 2100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  courseId?: string;

  @ApiPropertyOptional({ enum: ExaminationType })
  @IsOptional()
  @IsEnum(ExaminationType)
  type?: ExaminationType;

  @ApiPropertyOptional({ example: 1, minimum: 1, maximum: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  semester?: number;
}

export interface AdminExaminationResponse {
  id: string;
  title: string;
  facultyId: string;
  departmentId: string;
  courseId: string;
  courseName?: string;
  courseCode?: string;
  year: number;
  semester: number | null;
  type: ExaminationType;
  fileKind: FileKind;
  originalName: string;
  originalMimeType: string;
  originalSizeBytes: number;
  viewMimeType: string | null;
  viewSizeBytes: number | null;
  conversionStatus: ConversionStatus;
  conversionError: string | null;
  uploaderId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StudentExaminationResponse {
  id: string;
  title: string;
  departmentId: string;
  courseId: string;
  courseName?: string;
  courseCode?: string;
  year: number;
  semester: number | null;
  type: ExaminationType;
  fileKind: FileKind;
  viewMimeType: string | null;
  viewSizeBytes: number | null;
  createdAt: Date;
}

export interface ExamYearSummary {
  year: number;
  count: number;
}

export interface ExamCourseSummary {
  courseId: string;
  courseName: string;
  courseCode: string;
  count: number;
}

export interface ExaminationAccessUrlResponse {
  url: string;
  expiresAt: Date;
  kind: FileKind;
  mimeType: string;
}
