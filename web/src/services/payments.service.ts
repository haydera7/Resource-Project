import { apiGet, apiPost } from '@/lib/api-client';
import { PaginatedResponse } from '@/types/api';
import {
  AdminPaymentDetail,
  AdminPaymentListItem,
  ListPaymentsParams,
  ReceiptSignedUrl,
} from '@/types/payments';

export const paymentsService = {
  list(
    params: ListPaymentsParams,
  ): Promise<PaginatedResponse<AdminPaymentListItem>> {
    return apiGet<PaginatedResponse<AdminPaymentListItem>>('/payments', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        status: params.status || undefined,
        planId: params.planId || undefined,
        bankAccountId: params.bankAccountId || undefined,
        fromDate: params.dateFrom || undefined,
        toDate: params.dateTo || undefined,
        flagged:
          typeof params.flagged === 'boolean' ? params.flagged : undefined,
        search: params.search?.trim() || undefined,
      },
    });
  },

  getById(id: string): Promise<AdminPaymentDetail> {
    return apiGet<AdminPaymentDetail>(`/payments/${id}`);
  },

  getReceiptUrl(id: string): Promise<ReceiptSignedUrl> {
    return apiGet<ReceiptSignedUrl>(`/payments/${id}/receipt-url`);
  },

  approve(id: string): Promise<AdminPaymentDetail> {
    return apiPost<AdminPaymentDetail>(`/payments/${id}/approve`);
  },

  reject(id: string, reason: string): Promise<AdminPaymentDetail> {
    return apiPost<AdminPaymentDetail>(`/payments/${id}/reject`, {
      reason: reason.trim(),
    });
  },
};
