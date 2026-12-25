import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class CreateDepartmentDto {
  @ApiProperty({ example: 'Software Engineering' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional({ example: 'SWE' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  code?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'Required for SUPER_ADMIN. For ADMIN, defaults to their assigned faculty; mismatching values are rejected with 403.',
  })
  @IsOptional()
  @IsUUID()
  facultyId?: string;
}

export class UpdateDepartmentDto {
  @ApiPropertyOptional({ example: 'Software Engineering' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name?: string;

  @ApiPropertyOptional({ example: 'SWE', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  code?: string | null;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'SUPER_ADMIN only; ADMIN cannot move a department.',
  })
  @IsOptional()
  @IsUUID()
  facultyId?: string;
}

export class ListDepartmentsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search departments by name or code' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'Filter by facultyId. ADMIN is auto-scoped to own faculty; another facultyId returns 403.',
  })
  @IsOptional()
  @IsUUID()
  facultyId?: string;
}

export interface DepartmentResponse {
  id: string;
  name: string;
  code: string | null;
  facultyId: string;
  courseCount: number;
  createdAt: Date;
  updatedAt: Date;
}
