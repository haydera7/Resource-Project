import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { Role } from '../../common/constants/roles.enum';
import { UserStatus } from '../../common/constants/user-status.enum';
import { Department } from '../academic/entities/department.entity';
import { Faculty } from '../academic/entities/faculty.entity';
import { User } from '../users/entities/user.entity';
import { ChangePasswordDto, ForgotPasswordDto, LoginDto, RefreshTokenDto, RegisterStudentDto, ResetPasswordDto, UpdateProfileDto } from './dto/auth.dto';
import { PasswordResetCode } from './entities/password-reset-code.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { type MailService } from './interfaces/mail-service.interface';
export interface SafeUserResponse {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    role: Role;
    status: UserStatus;
    facultyId: string | null;
    departmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
}
export interface AuthTokensResponse {
    accessToken: string;
    refreshToken: string;
    user: SafeUserResponse;
}
export declare class AuthService {
    private readonly usersRepository;
    private readonly refreshTokensRepository;
    private readonly resetCodesRepository;
    private readonly facultiesRepository;
    private readonly departmentsRepository;
    private readonly jwtService;
    private readonly configService;
    private readonly eventEmitter;
    private readonly mailService;
    constructor(usersRepository: Repository<User>, refreshTokensRepository: Repository<RefreshToken>, resetCodesRepository: Repository<PasswordResetCode>, facultiesRepository: Repository<Faculty>, departmentsRepository: Repository<Department>, jwtService: JwtService, configService: ConfigService, eventEmitter: EventEmitter2, mailService: MailService);
    toSafeUser(user: User): SafeUserResponse;
    register(dto: RegisterStudentDto): Promise<AuthTokensResponse>;
    login(dto: LoginDto): Promise<AuthTokensResponse>;
    refresh(dto: RefreshTokenDto): Promise<AuthTokensResponse>;
    logout(userId: string, dto: RefreshTokenDto): Promise<{
        message: string;
    }>;
    logoutAll(userId: string): Promise<{
        message: string;
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    changePassword(userId: string, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    getProfile(userId: string): Promise<SafeUserResponse>;
    updateProfile(userId: string, dto: UpdateProfileDto): Promise<SafeUserResponse>;
    revokeAllUserTokens(userId: string): Promise<void>;
    private issueTokenPair;
    private verifyRefreshJwt;
    private computeExpiryDate;
}
