import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class CreateCourseDto {
    name: string;
    code: string;
    description?: string;
    departmentId: string;
}
export declare class UpdateCourseDto {
    name?: string;
    code?: string;
    description?: string | null;
    departmentId?: string;
}
export declare class ListCoursesQueryDto extends PaginationQueryDto {
    search?: string;
    departmentId?: string;
}
