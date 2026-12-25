import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class CreateFacultyDto {
    name: string;
    description?: string;
}
export declare class UpdateFacultyDto {
    name?: string;
    description?: string | null;
}
export declare class ListFacultiesQueryDto extends PaginationQueryDto {
    search?: string;
}
export interface FacultyResponse {
    id: string;
    name: string;
    description: string | null;
    departmentCount: number;
    createdAt: Date;
    updatedAt: Date;
}
