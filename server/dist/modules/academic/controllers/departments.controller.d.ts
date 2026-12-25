import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { CreateDepartmentDto, ListDepartmentsQueryDto, UpdateDepartmentDto } from '../dto/departments.dto';
import { DepartmentsService } from '../services/departments.service';
export declare class DepartmentsController {
    private readonly departmentsService;
    constructor(departmentsService: DepartmentsService);
    findAll(user: AuthenticatedUser, query: ListDepartmentsQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../dto/departments.dto").DepartmentResponse>>;
    findOne(user: AuthenticatedUser, id: string): Promise<import("../dto/departments.dto").DepartmentResponse>;
    create(user: AuthenticatedUser, dto: CreateDepartmentDto): Promise<import("../dto/departments.dto").DepartmentResponse>;
    update(user: AuthenticatedUser, id: string, dto: UpdateDepartmentDto): Promise<import("../dto/departments.dto").DepartmentResponse>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        message: string;
    }>;
}
