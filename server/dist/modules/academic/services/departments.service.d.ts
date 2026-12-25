import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../deletion/deletion-guard.service';
import { CreateDepartmentDto, DepartmentResponse, ListDepartmentsQueryDto, UpdateDepartmentDto } from '../dto/departments.dto';
import { Department } from '../entities/department.entity';
import { Faculty } from '../entities/faculty.entity';
import { AcademicScopeService } from './academic-scope.service';
export declare class DepartmentsService {
    private readonly departmentsRepository;
    private readonly facultiesRepository;
    private readonly scopeService;
    private readonly deletionGuard;
    constructor(departmentsRepository: Repository<Department>, facultiesRepository: Repository<Faculty>, scopeService: AcademicScopeService, deletionGuard: DeletionGuardService);
    private toResponse;
    findAll(user: AuthenticatedUser, query: ListDepartmentsQueryDto): Promise<PaginatedResponse<DepartmentResponse>>;
    findOne(user: AuthenticatedUser, id: string): Promise<DepartmentResponse>;
    create(user: AuthenticatedUser, dto: CreateDepartmentDto): Promise<DepartmentResponse>;
    update(user: AuthenticatedUser, id: string, dto: UpdateDepartmentDto): Promise<DepartmentResponse>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        message: string;
    }>;
    private assertUniqueInFaculty;
}
