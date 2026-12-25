import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { PlanLimitType } from '../../plans/enums/plan-limit-type.enum';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Lab Manuals' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Laboratory Manuals' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ enum: PlanLimitType, nullable: true })
  @IsOptional()
  @IsEnum(PlanLimitType)
  planLimitType?: PlanLimitType | null;
}

export class ListCategoriesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search categories by name' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
