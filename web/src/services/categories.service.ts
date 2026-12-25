import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from '@/lib/api-client';
import { CategoryFormValues } from '@/lib/resource-schemas';
import { PaginatedResponse } from '@/types/api';
import { CategoryItem, ListCategoriesParams } from '@/types/resources';

export const categoriesService = {
  list(params: ListCategoriesParams): Promise<PaginatedResponse<CategoryItem>> {
    return apiGet<PaginatedResponse<CategoryItem>>('/categories', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search?.trim() || undefined,
      },
    });
  },

  async create(values: CategoryFormValues): Promise<CategoryItem> {
    const created = await apiPost<CategoryItem>('/categories', {
      name: values.name.trim(),
    });
    if (values.planLimitType) {
      return apiPatch<CategoryItem>(`/categories/${created.id}`, {
        planLimitType: values.planLimitType,
      });
    }
    return created;
  },

  update(id: string, values: CategoryFormValues): Promise<CategoryItem> {
    return apiPatch<CategoryItem>(`/categories/${id}`, {
      name: values.name.trim(),
      planLimitType: values.planLimitType ?? null,
    });
  },

  activate(id: string): Promise<CategoryItem> {
    return apiPatch<CategoryItem>(`/categories/${id}/activate`);
  },

  deactivate(id: string): Promise<CategoryItem> {
    return apiPatch<CategoryItem>(`/categories/${id}/deactivate`);
  },

  remove(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/categories/${id}`);
  },
};
