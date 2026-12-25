import { FileKind } from '@/config/resource-files';
import { PaginationParams } from '@/types/api';
import { ConversionStatus } from '@/types/resources';

export type ExaminationType =
  | 'MIDTERM'
  | 'FINAL'
  | 'SUPPLEMENTARY'
  | 'QUIZ'
  | 'OTHER';

export interface ExaminationItem {
  id: string;
  title: string;
  facultyId: string;
  departmentId: string;
  courseId: string;
  courseName?: string;
  courseCode?: string;
  year: number;
  semester: number | null;
  type: ExaminationType;
  fileKind: FileKind;
  originalName: string;
  originalMimeType: string;
  originalSizeBytes: number;
  viewMimeType: string | null;
  viewSizeBytes: number | null;
  conversionStatus: ConversionStatus;
  conversionError: string | null;
  uploaderId: string;
  createdAt: string;
  updatedAt: string;
  department?: { id: string; name: string };
  faculty?: { id: string; name: string };
  course?: { id: string; name: string; code: string };
  uploader?: { id: string; fullName: string };
}

export interface ExaminationPreviewUrl {
  url: string;
  expiresAt: string;
  kind: FileKind;
  mimeType: string;
}

export interface ListExaminationsParams extends PaginationParams {
  search?: string;
  departmentId?: string;
  courseId?: string;
  year?: number;
  type?: ExaminationType;
  semester?: number;
  conversionStatus?: ConversionStatus;
}
