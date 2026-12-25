import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from '@/lib/api-client';
import { FacultyFormValues } from '@/lib/academic-schemas';
import { FacultyItem, ListFacultiesParams } from '@/types/academic';
import { PaginatedResponse } from '@/types/api';

export const facultiesService = {
  list(params: ListFacultiesParams): Promise<PaginatedResponse<FacultyItem>> {
    return apiGet<PaginatedResponse<FacultyItem>>('/faculties', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search?.trim() || undefined,
      },
    });
  },

  getById(id: string): Promise<FacultyItem> {
    return apiGet<FacultyItem>(`/faculties/${id}`);
  },

  create(values: FacultyFormValues): Promise<FacultyItem> {
    return apiPost<FacultyItem>('/faculties', {
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
    });
  },

  update(id: string, values: FacultyFormValues): Promise<FacultyItem> {
    return apiPatch<FacultyItem>(`/faculties/${id}`, {
      name: values.name.trim(),
      description: values.description?.trim() || null,
    });
  },

  remove(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/faculties/${id}`);
  },
};
