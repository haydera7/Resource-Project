import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from '@/lib/api-client';
import { DepartmentFormValues } from '@/lib/academic-schemas';
import { DepartmentItem, ListDepartmentsParams } from '@/types/academic';
import { PaginatedResponse } from '@/types/api';

export const departmentsService = {
  list(
    params: ListDepartmentsParams,
  ): Promise<PaginatedResponse<DepartmentItem>> {
    return apiGet<PaginatedResponse<DepartmentItem>>('/departments', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search?.trim() || undefined,
        facultyId: params.facultyId || undefined,
      },
    });
  },

  getById(id: string): Promise<DepartmentItem> {
    return apiGet<DepartmentItem>(`/departments/${id}`);
  },

  create(values: DepartmentFormValues): Promise<DepartmentItem> {
    return apiPost<DepartmentItem>('/departments', {
      name: values.name.trim(),
      code: values.code?.trim() || undefined,
      facultyId: values.facultyId,
    });
  },

  update(
    id: string,
    values: Omit<DepartmentFormValues, 'facultyId'> & { facultyId?: string },
  ): Promise<DepartmentItem> {
    return apiPatch<DepartmentItem>(`/departments/${id}`, {
      name: values.name.trim(),
      code: values.code?.trim() || null,
      facultyId: values.facultyId || undefined,
    });
  },

  remove(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/departments/${id}`);
  },
};
