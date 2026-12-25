import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ConversionStatus, FileKind } from '../../resources/enums/resource.enums';
import { ExaminationType } from '../enums/examination-type.enum';
export declare class CreateExaminationDto {
    title: string;
    departmentId: string;
    courseId: string;
    year: number;
    type: ExaminationType;
    semester?: number;
}
export declare class UpdateExaminationDto {
    title?: string;
    courseId?: string;
    year?: number;
    type?: ExaminationType;
    semester?: number | null;
}
export declare class ListAdminExaminationsQueryDto extends PaginationQueryDto {
    search?: string;
    departmentId?: string;
    courseId?: string;
    year?: number;
    type?: ExaminationType;
    semester?: number;
    conversionStatus?: ConversionStatus;
}
export declare class ListStudentExaminationsQueryDto extends PaginationQueryDto {
    search?: string;
    year?: number;
    courseId?: string;
    type?: ExaminationType;
    semester?: number;
}
export interface AdminExaminationResponse {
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
    createdAt: Date;
    updatedAt: Date;
}
export interface StudentExaminationResponse {
    id: string;
    title: string;
    departmentId: string;
    courseId: string;
    courseName?: string;
    courseCode?: string;
    year: number;
    semester: number | null;
    type: ExaminationType;
    fileKind: FileKind;
    viewMimeType: string | null;
    viewSizeBytes: number | null;
    createdAt: Date;
}
export interface ExamYearSummary {
    year: number;
    count: number;
}
export interface ExamCourseSummary {
    courseId: string;
    courseName: string;
    courseCode: string;
    count: number;
}
export interface ExaminationAccessUrlResponse {
    url: string;
    expiresAt: Date;
    kind: FileKind;
    mimeType: string;
}
