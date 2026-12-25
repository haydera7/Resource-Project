import { Repository } from 'typeorm';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { Faculty } from '../academic/entities/faculty.entity';
import { RefreshToken } from '../auth/entities/refresh-token.entity';
import { SafeUserResponse } from '../auth/auth.service';
import { CreateAdminDto, ListAdminsQueryDto, ResetAdminPasswordDto, UpdateAdminDto } from './dto/admins.dto';
import { User } from './entities/user.entity';
export declare class AdminsService {
    private readonly usersRepository;
    private readonly facultiesRepository;
    private readonly refreshTokensRepository;
    constructor(usersRepository: Repository<User>, facultiesRepository: Repository<Faculty>, refreshTokensRepository: Repository<RefreshToken>);
    private toSafeAdmin;
    create(dto: CreateAdminDto): Promise<SafeUserResponse>;
    findAll(query: ListAdminsQueryDto): Promise<PaginatedResponse<SafeUserResponse>>;
    findOne(id: string): Promise<SafeUserResponse>;
    update(id: string, dto: UpdateAdminDto): Promise<SafeUserResponse>;
    resetPassword(id: string, dto: ResetAdminPasswordDto): Promise<{
        message: string;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
    private findAdminOrFail;
    private revokeAdminTokens;
}
