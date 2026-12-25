import { UserStatus } from '../../../common/constants/user-status.enum';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class CreateAdminDto {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    facultyId: string;
}
export declare class UpdateAdminDto {
    fullName?: string;
    facultyId?: string;
    status?: UserStatus;
}
export declare class ResetAdminPasswordDto {
    newPassword: string;
}
export declare class ListAdminsQueryDto extends PaginationQueryDto {
    search?: string;
}
