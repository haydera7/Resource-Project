import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { BankAccountSnapshot } from '../../bank-accounts/dto/bank-accounts.dto';
import {
  PaymentDecision,
  PaymentFlag,
  PaymentPlanSnapshot,
  PaymentStatus,
} from '../enums/payment.enums';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class SubmitPaymentDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  planId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  bankAccountId!: string;

  @ApiPropertyOptional({
    example: 'FT2512345678',
    description: '4 to 64 characters of letters, digits, -, _, or /',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const t = value.trim();
    return t.length > 0 ? t : undefined;
  })
  @IsString()
  @Matches(/^[A-Za-z0-9\-_/]{4,64}$/, {
    message:
      'Transaction reference must be 4 to 64 characters of letters, digits, hyphen, underscore, or slash',
  })
  transactionReference?: string;
}

export class RejectPaymentDto {
  @ApiProperty({ example: 'Transaction reference could not be verified.' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @Length(3, 500)
  reason!: string;
}

export class ListStudentPaymentsQueryDto extends PaginationQueryDto {}

export class ListAdminPaymentsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  planId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  bankAccountId?: string;

  @ApiPropertyOptional({ description: 'ISO date start (inclusive)' })
  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @ApiPropertyOptional({ description: 'ISO date end (inclusive)' })
  @IsOptional()
  @IsDateString()
  toDate?: string;

  @ApiPropertyOptional({ description: 'Filter payments that have flags' })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  @IsBoolean()
  flagged?: boolean;

  @ApiPropertyOptional({
    description: 'Search by student name, email, or transaction reference',
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;
}

export interface StudentPaymentSubmissionResponse {
  id: string;
  status: PaymentStatus;
  expectedAmount: number;
  currency: string;
  planName: string;
  bankName: string;
  submittedAt: Date;
}

export interface StudentPaymentHistoryItem {
  id: string;
  planName: string;
  expectedAmount: number;
  currency: string;
  bankName: string;
  accountNumber: string;
  transactionReference: string | null;
  hasReceipt: boolean;
  status: PaymentStatus;
  rejectionReason: string | null;
  submittedAt: Date;
  decidedAt: Date | null;
}

export interface AdminPaymentListItem {
  id: string;
  student: {
    id: string;
    fullName: string;
    email: string;
  };
  planName: string;
  expectedAmount: number;
  currency: string;
  bankName: string;
  transactionReference: string | null;
  hasReceipt: boolean;
  flags: PaymentFlag[];
  status: PaymentStatus;
  submittedAt: Date;
  decidedAt: Date | null;
}

export interface AdminPaymentDetailResponse {
  id: string;
  student: {
    id: string;
    fullName: string;
    email: string;
    facultyName: string | null;
    departmentName: string | null;
  };
  planId: string;
  planSnapshot: PaymentPlanSnapshot;
  expectedAmount: number;
  currency: string;
  bankAccountId: string;
  accountSnapshot: BankAccountSnapshot;
  transactionReference: string | null;
  receipt: {
    mimeType: string;
    sizeBytes: number;
  } | null;
  status: PaymentStatus;
  flags: PaymentFlag[];
  subscriptionId: string | null;
  submittedAt: Date;
  decidedAt: Date | null;
  verification: {
    id: string;
    decision: PaymentDecision;
    reason: string | null;
    verifiedById: string;
    verifiedByName: string | null;
    decidedAt: Date;
  } | null;
  events: Array<{
    id: string;
    fromStatus: PaymentStatus | null;
    toStatus: PaymentStatus;
    actorId: string | null;
    note: string | null;
    createdAt: Date;
  }>;
  otherPayments: Array<{
    id: string;
    status: PaymentStatus;
    submittedAt: Date;
  }>;
}

export interface ReceiptSignedUrlResponse {
  url: string;
  expiresAt: Date;
  mimeType: string;
}
