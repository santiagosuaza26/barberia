import { JWTPayload } from '@/utils/jwt.utils';
import { UserRole, UserStatus } from '@/models/enums/user-role.enum';
import { ApiResponse } from '@/types/global.types';
export interface AuthResult {
    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        role: UserRole;
        status: UserStatus;
        avatarUrl?: string;
    };
    tokens: {
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    };
}
export interface PasswordResetResult {
    success: boolean;
    message: string;
}
export declare class AuthService {
    register(userData: {
        firstName: string;
        lastName: string;
        email: string;
        phone?: string;
        document?: string;
        password: string;
        role?: UserRole;
    }): Promise<ApiResponse<{
        userId: string;
    }>>;
    login(email: string, password: string): Promise<ApiResponse<AuthResult>>;
    refreshToken(refreshToken: string): Promise<ApiResponse<{
        accessToken: string;
        expiresIn: number;
    }>>;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<ApiResponse<void>>;
    initiatePasswordReset(email: string): Promise<ApiResponse<{
        resetToken: string;
    }>>;
    resetPassword(token: string, newPassword: string): Promise<ApiResponse<void>>;
    verifyToken(token: string): Promise<ApiResponse<JWTPayload>>;
    logout(token: string): Promise<ApiResponse<void>>;
}
//# sourceMappingURL=auth.service.d.ts.map