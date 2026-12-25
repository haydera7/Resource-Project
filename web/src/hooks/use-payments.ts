'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { paymentsService } from '@/services/payments.service';
import { ListPaymentsParams } from '@/types/payments';

export const paymentKeys = {
  all: ['payments'] as const,
  list: (params: ListPaymentsParams) => ['payments', 'list', params] as const,
  detail: (id: string) => ['payments', 'detail', id] as const,
  pendingCount: ['payments', 'pending-count'] as const,
  receiptUrl: (id: string) => ['payments', 'receipt-url', id] as const,
};

export function usePaymentsQuery(params: ListPaymentsParams, enabled = true) {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: () => paymentsService.list(params),
    enabled,
  });
}

export function usePendingPaymentsCountQuery(enabled = true) {
  return useQuery({
    queryKey: paymentKeys.pendingCount,
    queryFn: async () => {
      const res = await paymentsService.list({
        status: 'PENDING',
        page: 1,
        limit: 1,
      });
      return res.meta.totalItems;
    },
    enabled,
    refetchInterval: () => {
      if (typeof document !== 'undefined' && document.hidden) {
        return false;
      }
      return 60_000;
    },
  });
}

export function usePaymentDetailQuery(id: string | null) {
  return useQuery({
    queryKey: paymentKeys.detail(id ?? ''),
    queryFn: () => paymentsService.getById(id!),
    enabled: Boolean(id),
  });
}

export function useApprovePaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => paymentsService.approve(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
      void queryClient.invalidateQueries({ queryKey: paymentKeys.detail(id) });
      void queryClient.invalidateQueries({
        queryKey: paymentKeys.pendingCount,
      });
    },
  });
}

export function useRejectPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      paymentsService.reject(id, reason),
    onSuccess: (_data, { id }) => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
      void queryClient.invalidateQueries({ queryKey: paymentKeys.detail(id) });
      void queryClient.invalidateQueries({
        queryKey: paymentKeys.pendingCount,
      });
    },
  });
}
