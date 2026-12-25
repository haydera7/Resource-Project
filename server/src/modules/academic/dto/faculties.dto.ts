import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class CreateFacultyDto {
  @ApiProperty({ example: 'Engineering' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional({ example: 'Jimma Institute of Technology' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateFacultyDto {
  @ApiPropertyOptional({ example: 'Engineering & Technology' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string | null;
}

export class ListFacultiesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search faculties by name' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

export interface FacultyResponse {
  id: string;
  name: string;
  description: string | null;
  departmentCount: number;
  createdAt: Date;
  updatedAt: Date;
}
