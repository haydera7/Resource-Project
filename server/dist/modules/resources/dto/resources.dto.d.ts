import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ConversionStatus, FileKind, ResourceStatus } from '../enums/resource.enums';
export declare class CreateResourceDto {
    title: string;
    description?: string;
    departmentId: string;
    categoryId: string;
    semester?: number;
    status?: ResourceStatus;
}
export declare class UpdateResourceDto {
    title?: string;
    description?: string | null;
    categoryId?: string;
    semester?: number | null;
    status?: ResourceStatus;
}
export declare class ListAdminResourcesQueryDto extends PaginationQueryDto {
    search?: string;
    departmentId?: string;
    categoryId?: string;
    status?: ResourceStatus;
    semester?: number;
    conversionStatus?: ConversionStatus;
}
export declare class ListStudentResourcesQueryDto extends PaginationQueryDto {
    search?: string;
    categoryId?: string;
    semester?: number;
}
export interface AdminResourceResponse {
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
    publishedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
export interface StudentResourceResponse {
    id: string;
    title: string;
    description: string | null;
    departmentId: string;
    categoryId: string;
    semester: number | null;
    fileKind: FileKind;
    viewMimeType: string | null;
    viewSizeBytes: number | null;
    publishedAt: Date | null;
    createdAt: Date;
}
export interface ResourceAccessUrlResponse {
    url: string;
    expiresAt: Date;
    kind: FileKind;
    mimeType: string;
}
