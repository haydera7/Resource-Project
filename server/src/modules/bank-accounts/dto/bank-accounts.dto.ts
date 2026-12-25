import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import {
  BankAccountStatus,
  BankAccountType,
} from '../enums/bank-account.enums';
import {
  normalizeAccountNumber,
  normalizeBankText,
} from '../helpers/bank-account.helpers';

const trimBankText = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? normalizeBankText(value) : value;

const trimAccountNumber = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? normalizeAccountNumber(value) : value;

const trimOptionalText = ({ value }: { value: unknown }): unknown => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export class CreateBankAccountDto {
  @ApiProperty({ example: 'Commercial Bank of Ethiopia' })
  @Transform(trimBankText)
  @IsString()
  @IsNotEmpty({ message: 'Bank name is required' })
  @MaxLength(120)
  bankName!: string;

  @ApiProperty({ example: 'Jimma University SRMS' })
  @Transform(trimBankText)
  @IsString()
  @IsNotEmpty({ message: 'Account holder name is required' })
  @MaxLength(150)
  holderName!: string;

  @ApiProperty({ example: '1000-0000-1234' })
  @Transform(trimAccountNumber)
  @IsString()
  @Matches(/^[A-Za-z0-9 -]{4,30}$/, {
    message:
      'Account number must be 4 to 30 characters using letters, digits, spaces, or hyphens',
  })
  accountNumber!: string;

  @ApiProperty({ enum: BankAccountType, example: BankAccountType.BANK })
  @IsEnum(BankAccountType)
  type!: BankAccountType;

  @ApiPropertyOptional({
    enum: BankAccountStatus,
    default: BankAccountStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(BankAccountStatus)
  status?: BankAccountStatus;

  @ApiPropertyOptional({
    example: 'Include your full name and student ID in the transfer reason.',
    nullable: true,
  })
  @Transform(trimOptionalText)
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  @Matches(/^[^<>]*$/, {
    message: 'Instructions must be plain text without HTML or markup tags',
  })
  instructions?: string | null;
}

export class UpdateBankAccountDto {
  @ApiPropertyOptional({ example: 'Commercial Bank of Ethiopia' })
  @IsOptional()
  @Transform(trimBankText)
  @IsString()
  @IsNotEmpty({ message: 'Bank name cannot be empty' })
  @MaxLength(120)
  bankName?: string;

  @ApiPropertyOptional({ example: 'Jimma University SRMS' })
  @IsOptional()
  @Transform(trimBankText)
  @IsString()
  @IsNotEmpty({ message: 'Account holder name cannot be empty' })
  @MaxLength(150)
  holderName?: string;

  @ApiPropertyOptional({ example: '1000-0000-5678' })
  @IsOptional()
  @Transform(trimAccountNumber)
  @IsString()
  @Matches(/^[A-Za-z0-9 -]{4,30}$/, {
    message:
      'Account number must be 4 to 30 characters using letters, digits, spaces, or hyphens',
  })
  accountNumber?: string;

  @ApiPropertyOptional({ enum: BankAccountType })
  @IsOptional()
  @IsEnum(BankAccountType)
  type?: BankAccountType;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimOptionalText)
  @IsString()
  @MaxLength(1000)
  @Matches(/^[^<>]*$/, {
    message: 'Instructions must be plain text without HTML or markup tags',
  })
  instructions?: string | null;
}

export class ListBankAccountsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Search by bank name, holder name, or account number',
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;

  @ApiPropertyOptional({ enum: BankAccountStatus })
  @IsOptional()
  @IsEnum(BankAccountStatus)
  status?: BankAccountStatus;

  @ApiPropertyOptional({ enum: BankAccountType })
  @IsOptional()
  @IsEnum(BankAccountType)
  type?: BankAccountType;
}

export class ListBankAccountAuditLogsQueryDto extends PaginationQueryDto {}

export interface StudentBankAccountResponse {
  id: string;
  bankName: string;
  holderName: string;
  accountNumber: string;
  type: BankAccountType;
  instructions: string | null;
}

export interface BankAccountSnapshot {
  readonly bankAccountId: string;
  readonly bankName: string;
  readonly institutionKey: string;
  readonly holderName: string;
  readonly accountNumber: string;
  readonly type: BankAccountType;
  readonly instructions: string | null;
  readonly capturedAt: string;
}
