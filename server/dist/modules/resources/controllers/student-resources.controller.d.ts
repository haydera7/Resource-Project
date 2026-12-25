import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { ListStudentResourcesQueryDto } from '../dto/resources.dto';
import { ResourcesService } from '../services/resources.service';
export declare class StudentResourcesController {
    private readonly resourcesService;
    constructor(resourcesService: ResourcesService);
    findAll(student: AuthenticatedUser, query: ListStudentResourcesQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../dto/resources.dto").StudentResourceResponse>>;
    findOne(student: AuthenticatedUser, id: string): Promise<import("../dto/resources.dto").StudentResourceResponse>;
    access(student: AuthenticatedUser, id: string): Promise<import("../dto/resources.dto").ResourceAccessUrlResponse>;
}
