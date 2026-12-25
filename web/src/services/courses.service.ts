import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from '@/lib/api-client';
import { CourseFormValues } from '@/lib/academic-schemas';
import { CourseItem, ListCoursesParams } from '@/types/academic';
import { PaginatedResponse } from '@/types/api';

export const coursesService = {
  list(params: ListCoursesParams): Promise<PaginatedResponse<CourseItem>> {
    return apiGet<PaginatedResponse<CourseItem>>('/courses', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search?.trim() || undefined,
        departmentId: params.departmentId || undefined,
      },
    });
  },

  getById(id: string): Promise<CourseItem> {
    return apiGet<CourseItem>(`/courses/${id}`);
  },

  create(values: CourseFormValues): Promise<CourseItem> {
    return apiPost<CourseItem>('/courses', {
      departmentId: values.departmentId,
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
    });
  },

  update(
    id: string,
    values: Omit<CourseFormValues, 'departmentId'>,
  ): Promise<CourseItem> {
    return apiPatch<CourseItem>(`/courses/${id}`, {
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description?.trim() || null,
    });
  },

  remove(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/courses/${id}`);
  },
};
