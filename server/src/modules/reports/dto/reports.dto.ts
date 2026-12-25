import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { UserStatus } from '../../../common/constants/user-status.enum';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { SubscriptionStatus } from '../../subscriptions/enums/subscription-status.enum';

export class DateRangeQueryDto {
  @ApiPropertyOptional({
    description: 'Start date (inclusive) in Africa/Addis_Ababa (YYYY-MM-DD)',
    example: '2026-04-01',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'from must be in YYYY-MM-DD format',
  })
  from?: string;

  @ApiPropertyOptional({
    description: 'End date (inclusive) in Africa/Addis_Ababa (YYYY-MM-DD)',
    example: '2026-04-30',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'to must be in YYYY-MM-DD format',
  })
  to?: string;
}

export class StudentsReportQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search by student full name or email' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Filter by faculty ID' })
  @IsOptional()
  @IsUUID()
  facultyId?: string;

  @ApiPropertyOptional({ description: 'Filter by department ID' })
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Filter by current plan ID' })
  @IsOptional()
  @IsUUID()
  planId?: string;

  @ApiPropertyOptional({
    description: 'Filter by student account status',
    enum: UserStatus,
  })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiPropertyOptional({
    description: 'Filter by current subscription status',
    enum: SubscriptionStatus,
  })
  @IsOptional()
  @IsEnum(SubscriptionStatus)
  subscriptionStatus?: SubscriptionStatus;
}

export class SubscriptionsReportQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: SubscriptionStatus })
  @IsOptional()
  @IsEnum(SubscriptionStatus)
  status?: SubscriptionStatus;

  @ApiPropertyOptional({ description: 'Filter by plan ID' })
  @IsOptional()
  @IsUUID()
  planId?: string;

  @ApiPropertyOptional({
    description: 'Filter active subscriptions expiring within N days',
    minimum: 1,
    maximum: 365,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(365)
  expiringWithinDays?: number;
}

export class FacultyOverviewQueryDto {
  @ApiPropertyOptional({
    description:
      'Target faculty ID. Required for SUPER_ADMIN. For ADMIN, omitting uses their own faculty; passing another faculty returns 403.',
  })
  @IsOptional()
  @IsUUID()
  facultyId?: string;
}
