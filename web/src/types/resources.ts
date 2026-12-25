import { FileKind } from '@/config/resource-files';
import { PaginationParams } from '@/types/api';
import { PlanLimitType } from '@/types/plans';

export type ConversionStatus =
  | 'NOT_REQUIRED'
  | 'PENDING'
  | 'PROCESSING'
  | 'READY'
  | 'FAILED';

export type ResourceStatus = 'DRAFT' | 'PUBLISHED';

export interface CategoryItem {
  id: string;
  name: string;
  isActive: boolean;
  isSystem: boolean;
  planLimitType: PlanLimitType | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  description: string | null;
  facultyId: string;
  departmentId: string;
  categoryId: string;
  semester: number | null;
  fileKind: FileKind;
  originalName: string;
  originalMimeType: string;
  originalSizeBytes: number;
  viewMimeType: string | null;
  viewSizeBytes: number | null;
  conversionStatus: ConversionStatus;
  conversionError: string | null;
  uploaderId: string;
  status: ResourceStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  // Optional nested fields if returned by backend later
  department?: { id: string; name: string };
  faculty?: { id: string; name: string };
  category?: { id: string; name: string };
  uploader?: { id: string; fullName: string };
}

export interface ResourcePreviewUrl {
  url: string;
  expiresAt: string;
  kind: FileKind;
  mimeType: string;
}

export interface ListCategoriesParams extends PaginationParams {
  search?: string;
}

export interface ListResourcesParams extends PaginationParams {
  search?: string;
  departmentId?: string;
  categoryId?: string;
  status?: ResourceStatus;
  semester?: number;
  conversionStatus?: ConversionStatus;
}
