import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { CreateResourceDto, ListAdminResourcesQueryDto, UpdateResourceDto } from '../dto/resources.dto';
import { ResourcesService } from '../services/resources.service';
export declare class ResourcesController {
    private readonly resourcesService;
    constructor(resourcesService: ResourcesService);
    create(user: AuthenticatedUser, dto: CreateResourceDto, file: Express.Multer.File | undefined): Promise<import("../dto/resources.dto").AdminResourceResponse>;
    findAll(user: AuthenticatedUser, query: ListAdminResourcesQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../dto/resources.dto").AdminResourceResponse>>;
    findOne(user: AuthenticatedUser, id: string): Promise<import("../dto/resources.dto").AdminResourceResponse>;
    update(user: AuthenticatedUser, id: string, dto: UpdateResourceDto): Promise<import("../dto/resources.dto").AdminResourceResponse>;
    replaceFile(user: AuthenticatedUser, id: string, file: Express.Multer.File | undefined): Promise<import("../dto/resources.dto").AdminResourceResponse>;
    retryConversion(user: AuthenticatedUser, id: string): Promise<import("../dto/resources.dto").AdminResourceResponse>;
    previewUrl(user: AuthenticatedUser, id: string): Promise<import("../dto/resources.dto").ResourceAccessUrlResponse>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        message: string;
    }>;
}
