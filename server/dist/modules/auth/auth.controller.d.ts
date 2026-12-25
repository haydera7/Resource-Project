import { type AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { AuthService } from './auth.service';
import { ChangePasswordDto, ForgotPasswordDto, LoginDto, RefreshTokenDto, RegisterStudentDto, ResetPasswordDto, UpdateProfileDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterStudentDto): Promise<import("./auth.service").AuthTokensResponse>;
    login(dto: LoginDto): Promise<import("./auth.service").AuthTokensResponse>;
    refresh(dto: RefreshTokenDto): Promise<import("./auth.service").AuthTokensResponse>;
    logout(user: AuthenticatedUser, dto: RefreshTokenDto): Promise<{
        message: string;
    }>;
    logoutAll(user: AuthenticatedUser): Promise<{
        message: string;
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    changePassword(user: AuthenticatedUser, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    getProfile(user: AuthenticatedUser): Promise<import("./auth.service").SafeUserResponse>;
    updateProfile(user: AuthenticatedUser, dto: UpdateProfileDto): Promise<import("./auth.service").SafeUserResponse>;
}
