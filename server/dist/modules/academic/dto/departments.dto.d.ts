import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class CreateDepartmentDto {
    name: string;
    code?: string;
    facultyId?: string;
}
export declare class UpdateDepartmentDto {
    name?: string;
    code?: string | null;
    facultyId?: string;
}
export declare class ListDepartmentsQueryDto extends PaginationQueryDto {
    search?: string;
    facultyId?: string;
}
export interface DepartmentResponse {
    id: string;
    name: string;
    code: string | null;
    facultyId: string;
    courseCount: number;
    createdAt: Date;
    updatedAt: Date;
}
