import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api-client';
import { BankAccountFormValues } from '@/lib/bank-account-schemas';
import { PaginatedResponse } from '@/types/api';
import {
  BankAccountAuditItem,
  BankAccountItem,
  ListBankAccountAuditParams,
  ListBankAccountsParams,
} from '@/types/bank-accounts';

export const bankAccountsService = {
  list(
    params: ListBankAccountsParams,
  ): Promise<PaginatedResponse<BankAccountItem>> {
    return apiGet<PaginatedResponse<BankAccountItem>>('/bank-accounts', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search?.trim() || undefined,
        status: params.status || undefined,
        type: params.type || undefined,
      },
    });
  },

  getById(id: string): Promise<BankAccountItem> {
    return apiGet<BankAccountItem>(`/bank-accounts/${id}`);
  },

  create(values: BankAccountFormValues): Promise<BankAccountItem> {
    return apiPost<BankAccountItem>('/bank-accounts', {
      bankName: values.bankName,
      holderName: values.holderName,
      accountNumber: values.accountNumber,
      type: values.type,
      status: values.status,
      instructions: values.instructions?.trim() || undefined,
    });
  },

  update(id: string, values: BankAccountFormValues): Promise<BankAccountItem> {
    return apiPatch<BankAccountItem>(`/bank-accounts/${id}`, {
      bankName: values.bankName,
      holderName: values.holderName,
      accountNumber: values.accountNumber,
      type: values.type,
      instructions: values.instructions?.trim() || null,
    });
  },

  activate(id: string): Promise<BankAccountItem> {
    return apiPost<BankAccountItem>(`/bank-accounts/${id}/activate`);
  },

  deactivate(id: string): Promise<BankAccountItem> {
    return apiPost<BankAccountItem>(`/bank-accounts/${id}/deactivate`);
  },

  remove(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/bank-accounts/${id}`);
  },

  listAuditLogs(
    id: string,
    params: ListBankAccountAuditParams,
  ): Promise<PaginatedResponse<BankAccountAuditItem>> {
    return apiGet<PaginatedResponse<BankAccountAuditItem>>(
      `/bank-accounts/${id}/audit-log`,
      {
        params: {
          page: params.page ?? 1,
          limit: params.limit ?? 15,
        },
      },
    );
  },
};
