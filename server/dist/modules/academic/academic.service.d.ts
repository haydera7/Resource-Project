import { Repository } from 'typeorm';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { Department } from './entities/department.entity';
import { Faculty } from './entities/faculty.entity';
export declare class AcademicService {
    private readonly facultiesRepository;
    private readonly departmentsRepository;
    constructor(facultiesRepository: Repository<Faculty>, departmentsRepository: Repository<Department>);
    listFaculties(query: PaginationQueryDto): Promise<PaginatedResponse<Faculty>>;
    listDepartmentsByFaculty(facultyId: string, query: PaginationQueryDto): Promise<PaginatedResponse<Department>>;
}
