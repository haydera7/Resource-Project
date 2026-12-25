import {
  apiClient,
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from '@/lib/api-client';
import {
  CreateExaminationFormValues,
  UpdateExaminationFormValues,
} from '@/lib/examination-schemas';
import { UploadProgressOptions } from '@/services/resources.service';
import { PaginatedResponse } from '@/types/api';
import {
  ExaminationItem,
  ExaminationPreviewUrl,
  ListExaminationsParams,
} from '@/types/examinations';

export const examinationsService = {
  list(
    params: ListExaminationsParams,
  ): Promise<PaginatedResponse<ExaminationItem>> {
    return apiGet<PaginatedResponse<ExaminationItem>>('/examinations', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search?.trim() || undefined,
        departmentId: params.departmentId || undefined,
        courseId: params.courseId || undefined,
        year: params.year || undefined,
        type: params.type || undefined,
        semester: params.semester || undefined,
        conversionStatus: params.conversionStatus || undefined,
      },
    });
  },

  getById(id: string): Promise<ExaminationItem> {
    return apiGet<ExaminationItem>(`/examinations/${id}`);
  },

  async create(
    values: CreateExaminationFormValues,
    file: File,
    options?: UploadProgressOptions,
  ): Promise<ExaminationItem> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', values.title.trim());
    formData.append('departmentId', values.departmentId);
    formData.append('courseId', values.courseId);
    formData.append('year', String(values.year));
    formData.append('type', values.type);
    if (typeof values.semester === 'number') {
      formData.append('semester', String(values.semester));
    }

    const res = await apiClient.post<ExaminationItem>(
      '/examinations',
      formData,
      {
        timeout: 0,
        signal: options?.signal,
        onUploadProgress: options?.onProgress,
      },
    );
    return res.data;
  },

  updateMetadata(
    id: string,
    values: UpdateExaminationFormValues,
  ): Promise<ExaminationItem> {
    return apiPatch<ExaminationItem>(`/examinations/${id}`, {
      title: values.title.trim(),
      courseId: values.courseId,
      year: values.year,
      type: values.type,
      semester: typeof values.semester === 'number' ? values.semester : null,
    });
  },

  async replaceFile(
    id: string,
    file: File,
    options?: UploadProgressOptions,
  ): Promise<ExaminationItem> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await apiClient.put<ExaminationItem>(
      `/examinations/${id}/file`,
      formData,
      {
        timeout: 0,
        signal: options?.signal,
        onUploadProgress: options?.onProgress,
      },
    );
    return res.data;
  },

  retryConversion(id: string): Promise<ExaminationItem> {
    return apiPost<ExaminationItem>(`/examinations/${id}/retry-conversion`);
  },

  getPreviewUrl(id: string): Promise<ExaminationPreviewUrl> {
    return apiGet<ExaminationPreviewUrl>(`/examinations/${id}/preview-url`);
  },

  remove(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/examinations/${id}`);
  },
};
