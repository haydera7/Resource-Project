import { PaginationParams } from '@/types/api';

export type BankAccountType = 'BANK' | 'MOBILE_MONEY' | 'OTHER';
export type BankAccountStatus = 'ACTIVE' | 'INACTIVE';
export type BankAccountAuditAction =
  | 'CREATED'
  | 'UPDATED'
  | 'ACTIVATED'
  | 'DEACTIVATED'
  | 'DELETED';

export interface BankAccountItem {
  id: string;
  bankName: string;
  institutionKey?: string;
  holderName: string;
  accountNumber: string;
  type: BankAccountType;
  status: BankAccountStatus;
  instructions: string | null;
  createdAt: string;
  updatedAt: string;
}

export type BankAccountAuditChanges = Record<
  string,
  { before: unknown; after: unknown }
>;

export interface BankAccountAuditItem {
  id: string;
  bankAccountId: string;
  actorId: string;
  actor?: { id: string; fullName: string };
  action: BankAccountAuditAction;
  changes: BankAccountAuditChanges;
  createdAt: string;
}

export interface ListBankAccountsParams extends PaginationParams {
  search?: string;
  status?: BankAccountStatus;
  type?: BankAccountType;
}

export type ListBankAccountAuditParams = PaginationParams;
