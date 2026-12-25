import { AxiosProgressEvent } from 'axios';
import {
  apiClient,
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from '@/lib/api-client';
import {
  CreateResourceFormValues,
  UpdateResourceFormValues,
} from '@/lib/resource-schemas';
import { PaginatedResponse } from '@/types/api';
import {
  ListResourcesParams,
  ResourceItem,
  ResourcePreviewUrl,
  ResourceStatus,
} from '@/types/resources';

export interface UploadProgressOptions {
  onProgress?: (event: AxiosProgressEvent) => void;
  signal?: AbortSignal;
}

export const resourcesService = {
  list(params: ListResourcesParams): Promise<PaginatedResponse<ResourceItem>> {
    return apiGet<PaginatedResponse<ResourceItem>>('/resources', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search?.trim() || undefined,
        departmentId: params.departmentId || undefined,
        categoryId: params.categoryId || undefined,
        status: params.status || undefined,
        semester: params.semester || undefined,
        conversionStatus: params.conversionStatus || undefined,
      },
    });
  },

  getById(id: string): Promise<ResourceItem> {
    return apiGet<ResourceItem>(`/resources/${id}`);
  },

  async create(
    values: CreateResourceFormValues,
    file: File,
    options?: UploadProgressOptions,
  ): Promise<ResourceItem> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', values.title.trim());
    if (values.description?.trim()) {
      formData.append('description', values.description.trim());
    }
    formData.append('departmentId', values.departmentId);
    formData.append('categoryId', values.categoryId);
    if (typeof values.semester === 'number') {
      formData.append('semester', String(values.semester));
    }
    formData.append('status', values.status);

    const res = await apiClient.post<ResourceItem>('/resources', formData, {
      timeout: 0,
      signal: options?.signal,
      onUploadProgress: options?.onProgress,
    });
    return res.data;
  },

  updateMetadata(
    id: string,
    values: UpdateResourceFormValues,
  ): Promise<ResourceItem> {
    return apiPatch<ResourceItem>(`/resources/${id}`, {
      title: values.title.trim(),
      description: values.description?.trim() || null,
      categoryId: values.categoryId,
      semester: typeof values.semester === 'number' ? values.semester : null,
    });
  },

  setStatus(id: string, status: ResourceStatus): Promise<ResourceItem> {
    return apiPatch<ResourceItem>(`/resources/${id}`, { status });
  },

  async replaceFile(
    id: string,
    file: File,
    options?: UploadProgressOptions,
  ): Promise<ResourceItem> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await apiClient.put<ResourceItem>(
      `/resources/${id}/file`,
      formData,
      {
        timeout: 0,
        signal: options?.signal,
        onUploadProgress: options?.onProgress,
      },
    );
    return res.data;
  },

  retryConversion(id: string): Promise<ResourceItem> {
    return apiPost<ResourceItem>(`/resources/${id}/retry-conversion`);
  },

  getPreviewUrl(id: string): Promise<ResourcePreviewUrl> {
    return apiGet<ResourcePreviewUrl>(`/resources/${id}/preview-url`);
  },

  remove(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/resources/${id}`);
  },
};
