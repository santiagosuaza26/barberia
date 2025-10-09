import { UserRole } from '@/models/enums/user-role.enum';
export declare class LoginDto {
    email: string;
    password: string;
    rememberMe?: boolean;
}
export declare class RegisterDto {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    document?: string;
    password: string;
    confirmPassword: string;
    acceptTerms?: boolean;
    role?: UserRole;
}
export declare class ForgotPasswordDto {
    email: string;
}
export declare class ResetPasswordDto {
    token: string;
    password: string;
    confirmPassword: string;
}
export declare class ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
}
export declare class VerifyTokenDto {
    token: string;
}
export declare class EmailVerificationDto {
    token: string;
}
export declare class ResendVerificationDto {
    email: string;
}
//# sourceMappingURL=auth.dto.d.ts.map