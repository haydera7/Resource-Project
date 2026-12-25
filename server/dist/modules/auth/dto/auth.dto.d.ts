export declare class RegisterStudentDto {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    facultyId: string;
    departmentId: string;
    deviceInfo?: string;
}
export declare class LoginDto {
    email: string;
    password: string;
    deviceInfo?: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
    deviceInfo?: string;
}
export declare class ForgotPasswordDto {
    email: string;
}
export declare class ResetPasswordDto {
    email: string;
    code: string;
    newPassword: string;
}
export declare class ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
}
export declare class UpdateProfileDto {
    fullName?: string;
    phone?: string | null;
}
