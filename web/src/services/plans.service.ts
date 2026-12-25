import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/lib/api-client';
import { PlanFormValues } from '@/lib/plan-schemas';
import { PaginatedResponse } from '@/types/api';
import { ListPlansParams, PlanItem, PlanLimitItem } from '@/types/plans';

function toLimitPayloads(limits: PlanFormValues['limits']): PlanLimitItem[] {
  return limits.map((row) => ({
    limitType: row.limitType,
    canAccess: row.canAccess,
    maxItems:
      row.canAccess && !row.unlimited && row.maxItems !== '' && row.maxItems !== null && row.maxItems !== undefined
        ? Number(row.maxItems)
        : null,
  }));
}

export const plansService = {
  list(params: ListPlansParams): Promise<PaginatedResponse<PlanItem>> {
    return apiGet<PaginatedResponse<PlanItem>>('/plans', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        isActive:
          typeof params.isActive === 'boolean' ? params.isActive : undefined,
      },
    });
  },

  getById(id: string): Promise<PlanItem> {
    return apiGet<PlanItem>(`/plans/${id}`);
  },

  create(values: PlanFormValues): Promise<PlanItem> {
    return apiPost<PlanItem>('/plans', {
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      price: values.price,
      durationDays: Number(values.durationDays),
      limits: toLimitPayloads(values.limits),
    });
  },

  updateMetadata(id: string, values: PlanFormValues): Promise<PlanItem> {
    return apiPatch<PlanItem>(`/plans/${id}`, {
      name: values.name.trim(),
      description: values.description?.trim() || null,
      ...(values.isDefault
        ? {}
        : {
            price: values.price,
            durationDays: Number(values.durationDays),
          }),
    });
  },

  replaceLimits(
    id: string,
    limits: PlanFormValues['limits'],
  ): Promise<PlanItem> {
    return apiPut<PlanItem>(`/plans/${id}/limits`, {
      limits: toLimitPayloads(limits),
    });
  },

  activate(id: string): Promise<PlanItem> {
    return apiPost<PlanItem>(`/plans/${id}/activate`);
  },

  deactivate(id: string): Promise<PlanItem> {
    return apiPost<PlanItem>(`/plans/${id}/deactivate`);
  },

  makeDefault(id: string): Promise<PlanItem> {
    return apiPost<PlanItem>(`/plans/${id}/make-default`);
  },

  remove(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/plans/${id}`);
  },
};
