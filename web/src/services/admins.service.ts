import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from '@/lib/api-client';
import {
  CreateAdminFormValues,
  ResetAdminPasswordFormValues,
  UpdateAdminFormValues,
} from '@/lib/auth-schemas';
import { PaginatedResponse, PaginationParams } from '@/types/api';
import { AuthUser } from '@/types/auth';

export interface ListAdminsParams extends PaginationParams {
  search?: string;
}

export const adminsService = {
  list(params: ListAdminsParams): Promise<PaginatedResponse<AuthUser>> {
    return apiGet<PaginatedResponse<AuthUser>>('/admins', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search?.trim() || undefined,
      },
    });
  },

  getById(id: string): Promise<AuthUser> {
    return apiGet<AuthUser>(`/admins/${id}`);
  },

  async create(values: CreateAdminFormValues): Promise<AuthUser> {
    const created = await apiPost<AuthUser>('/admins', {
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      facultyId: values.facultyId,
    });

    if (values.status === 'DISABLED') {
      return apiPatch<AuthUser>(`/admins/${created.id}`, {
        status: 'DISABLED',
      });
    }

    return created;
  },

  update(id: string, values: UpdateAdminFormValues): Promise<AuthUser> {
    return apiPatch<AuthUser>(`/admins/${id}`, values);
  },

  resetPassword(
    id: string,
    values: ResetAdminPasswordFormValues,
  ): Promise<{ message: string }> {
    return apiPost<{ message: string }>(`/admins/${id}/reset-password`, values);
  },

  remove(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/admins/${id}`);
  },
};
