import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { BankAccountStatus, BankAccountType } from '../enums/bank-account.enums';
export declare class CreateBankAccountDto {
    bankName: string;
    holderName: string;
    accountNumber: string;
    type: BankAccountType;
    status?: BankAccountStatus;
    instructions?: string | null;
}
export declare class UpdateBankAccountDto {
    bankName?: string;
    holderName?: string;
    accountNumber?: string;
    type?: BankAccountType;
    instructions?: string | null;
}
export declare class ListBankAccountsQueryDto extends PaginationQueryDto {
    search?: string;
    status?: BankAccountStatus;
    type?: BankAccountType;
}
export declare class ListBankAccountAuditLogsQueryDto extends PaginationQueryDto {
}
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
