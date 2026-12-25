import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { PlanLimitType } from '../enums/plan-limit-type.enum';

export class PlanLimitInputDto {
  @ApiProperty({ enum: PlanLimitType })
  @IsEnum(PlanLimitType)
  limitType!: PlanLimitType;

  @ApiProperty({ example: true })
  @IsBoolean()
  canAccess!: boolean;

  @ApiPropertyOptional({
    example: 10,
    nullable: true,
    description: 'Null means unlimited when canAccess is true',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxItems?: number | null;
}

export class CreatePlanDto {
  @ApiProperty({ example: 'Monthly Student Plan' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ example: 'Full access for 30 days' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiProperty({ example: 150.0, minimum: 0 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price!: number;

  @ApiProperty({ example: 30, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationDays!: number;

  @ApiPropertyOptional({ type: [PlanLimitInputDto] })
  @IsOptional()
  @IsArray()
  @ArrayUnique((item: PlanLimitInputDto) => item.limitType)
  @ValidateNested({ each: true })
  @Type(() => PlanLimitInputDto)
  limits?: PlanLimitInputDto[];
}

export class UpdatePlanDto {
  @ApiPropertyOptional({ example: 'Semester Plan' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @ApiPropertyOptional({ example: 450.0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ example: 150, minimum: 1, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationDays?: number | null;
}

export class ReplacePlanLimitsDto {
  @ApiProperty({ type: [PlanLimitInputDto] })
  @IsArray()
  @ArrayUnique((item: PlanLimitInputDto) => item.limitType)
  @ValidateNested({ each: true })
  @Type(() => PlanLimitInputDto)
  limits!: PlanLimitInputDto[];
}

export class ListPlansQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by active status' })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  @IsBoolean()
  isActive?: boolean;
}

export interface PlanLimitResponse {
  id: string;
  limitType: PlanLimitType;
  canAccess: boolean;
  maxItems: number | null;
}

export interface PlanResponse {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  durationDays: number | null;
  isActive: boolean;
  isDefault: boolean;
  subscriberCount: number;
  limits: PlanLimitResponse[];
  createdAt: Date;
  updatedAt: Date;
}
