import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { AcademicScopeService } from '../../academic/services/academic-scope.service';
import { type StorageService } from '../../storage/interfaces/storage-service.interface';
import { AdminResourceResponse, CreateResourceDto, ListAdminResourcesQueryDto, ListStudentResourcesQueryDto, ResourceAccessUrlResponse, StudentResourceResponse, UpdateResourceDto } from '../dto/resources.dto';
import { Category } from '../entities/category.entity';
import { ResourceAccess } from '../entities/resource-access.entity';
import { Resource } from '../entities/resource.entity';
import { type ResourceAccessPolicy } from '../policies/resource-access.policy';
import { FileValidationService } from './file-validation.service';
export declare class ResourcesService {
    private readonly resourcesRepository;
    private readonly categoriesRepository;
    private readonly resourceAccessRepository;
    private readonly scopeService;
    private readonly fileValidation;
    private readonly storageService;
    private readonly accessPolicy;
    private readonly logger;
    constructor(resourcesRepository: Repository<Resource>, categoriesRepository: Repository<Category>, resourceAccessRepository: Repository<ResourceAccess>, scopeService: AcademicScopeService, fileValidation: FileValidationService, storageService: StorageService, accessPolicy: ResourceAccessPolicy);
    toAdminResponse(resource: Resource): AdminResourceResponse;
    toStudentResponse(resource: Resource): StudentResourceResponse;
    create(user: AuthenticatedUser, dto: CreateResourceDto, file: Express.Multer.File): Promise<AdminResourceResponse>;
    findAllAdmin(user: AuthenticatedUser, query: ListAdminResourcesQueryDto): Promise<PaginatedResponse<AdminResourceResponse>>;
    findOneAdmin(user: AuthenticatedUser, id: string): Promise<AdminResourceResponse>;
    update(user: AuthenticatedUser, id: string, dto: UpdateResourceDto): Promise<AdminResourceResponse>;
    replaceFile(user: AuthenticatedUser, id: string, file: Express.Multer.File): Promise<AdminResourceResponse>;
    retryConversion(user: AuthenticatedUser, id: string): Promise<AdminResourceResponse>;
    getAdminPreviewUrl(user: AuthenticatedUser, id: string): Promise<ResourceAccessUrlResponse>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        message: string;
    }>;
    findAllStudent(student: AuthenticatedUser, query: ListStudentResourcesQueryDto): Promise<PaginatedResponse<StudentResourceResponse>>;
    findOneStudent(student: AuthenticatedUser, id: string): Promise<StudentResourceResponse>;
    accessStudentResource(student: AuthenticatedUser, id: string): Promise<ResourceAccessUrlResponse>;
    private findAdminResourceOrFail;
    private deleteStorageObjects;
}
