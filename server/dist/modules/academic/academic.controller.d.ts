import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { AcademicService } from './academic.service';
export declare class AcademicController {
    private readonly academicService;
    constructor(academicService: AcademicService);
    listFaculties(query: PaginationQueryDto): Promise<import("../../common/interfaces/paginated-response.interface").PaginatedResponse<import("./entities/faculty.entity").Faculty>>;
    listDepartmentsByFaculty(facultyId: string, query: PaginationQueryDto): Promise<import("../../common/interfaces/paginated-response.interface").PaginatedResponse<import("./entities/department.entity").Department>>;
}
