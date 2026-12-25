'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BankAccountFormValues } from '@/lib/bank-account-schemas';
import { bankAccountsService } from '@/services/bank-accounts.service';
import {
  ListBankAccountAuditParams,
  ListBankAccountsParams,
} from '@/types/bank-accounts';

export const bankAccountKeys = {
  all: ['bank-accounts'] as const,
  list: (params: ListBankAccountsParams) =>
    ['bank-accounts', 'list', params] as const,
  detail: (id: string) => ['bank-accounts', 'detail', id] as const,
  auditLog: (id: string, params: ListBankAccountAuditParams) =>
    ['bank-accounts', 'audit-log', id, params] as const,
};

export function useBankAccountsQuery(
  params: ListBankAccountsParams,
  enabled = true,
) {
  return useQuery({
    queryKey: bankAccountKeys.list(params),
    queryFn: () => bankAccountsService.list(params),
    enabled,
  });
}

export function useBankAccountAuditLogsQuery(
  id: string | null,
  params: ListBankAccountAuditParams,
) {
  return useQuery({
    queryKey: bankAccountKeys.auditLog(id ?? '', params),
    queryFn: () => bankAccountsService.listAuditLogs(id!, params),
    enabled: Boolean(id),
  });
}

export function useCreateBankAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: BankAccountFormValues) =>
      bankAccountsService.create(values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: bankAccountKeys.all }),
  });
}

export function useUpdateBankAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: BankAccountFormValues;
    }) => bankAccountsService.update(id, values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: bankAccountKeys.all }),
  });
}

export function useToggleBankAccountStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, activate }: { id: string; activate: boolean }) =>
      activate
        ? bankAccountsService.activate(id)
        : bankAccountsService.deactivate(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: bankAccountKeys.all }),
  });
}

export function useDeleteBankAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => bankAccountsService.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: bankAccountKeys.all }),
  });
}
