import { AdminsService } from './admins.service';
import { CreateAdminDto, ListAdminsQueryDto, ResetAdminPasswordDto, UpdateAdminDto } from './dto/admins.dto';
export declare class AdminsController {
    private readonly adminsService;
    constructor(adminsService: AdminsService);
    create(dto: CreateAdminDto): Promise<import("../auth/auth.service").SafeUserResponse>;
    findAll(query: ListAdminsQueryDto): Promise<import("../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../auth/auth.service").SafeUserResponse>>;
    findOne(id: string): Promise<import("../auth/auth.service").SafeUserResponse>;
    update(id: string, dto: UpdateAdminDto): Promise<import("../auth/auth.service").SafeUserResponse>;
    resetPassword(id: string, dto: ResetAdminPasswordDto): Promise<{
        message: string;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
