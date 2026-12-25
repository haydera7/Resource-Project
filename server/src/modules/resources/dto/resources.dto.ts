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
  ResourceStatus,
} from '../enums/resource.enums';

export class CreateResourceDto {
  @ApiProperty({ example: 'Week 1: Introduction to Algorithms' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional({ example: 'Lecture slides covering Big-O notation' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  departmentId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  categoryId!: string;

  @ApiPropertyOptional({ example: 1, minimum: 1, maximum: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  semester?: number;

  @ApiPropertyOptional({ enum: ResourceStatus, default: ResourceStatus.DRAFT })
  @IsOptional()
  @IsEnum(ResourceStatus)
  status?: ResourceStatus;
}

export class UpdateResourceDto {
  @ApiPropertyOptional({ example: 'Week 1: Introduction to Algorithms' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ example: 1, minimum: 1, maximum: 12, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  semester?: number | null;

  @ApiPropertyOptional({ enum: ResourceStatus })
  @IsOptional()
  @IsEnum(ResourceStatus)
  status?: ResourceStatus;
}

export class ListAdminResourcesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search resources by title' })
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
  categoryId?: string;

  @ApiPropertyOptional({ enum: ResourceStatus })
  @IsOptional()
  @IsEnum(ResourceStatus)
  status?: ResourceStatus;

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

export class ListStudentResourcesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search published resources by title' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ example: 1, minimum: 1, maximum: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  semester?: number;
}

export interface AdminResourceResponse {
  id: string;
  title: string;
  description: string | null;
  facultyId: string;
  departmentId: string;
  categoryId: string;
  semester: number | null;
  fileKind: FileKind;
  originalName: string;
  originalMimeType: string;
  originalSizeBytes: number;
  viewMimeType: string | null;
  viewSizeBytes: number | null;
  conversionStatus: ConversionStatus;
  conversionError: string | null;
  uploaderId: string;
  status: ResourceStatus;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StudentResourceResponse {
  id: string;
  title: string;
  description: string | null;
  departmentId: string;
  categoryId: string;
  semester: number | null;
  fileKind: FileKind;
  viewMimeType: string | null;
  viewSizeBytes: number | null;
  publishedAt: Date | null;
  createdAt: Date;
}

export interface ResourceAccessUrlResponse {
  url: string;
  expiresAt: Date;
  kind: FileKind;
  mimeType: string;
}
