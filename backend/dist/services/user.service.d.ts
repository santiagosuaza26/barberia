import { UserRole, UserStatus } from '@/models/enums/user-role.enum';
import { ApiResponse } from '@/types/global.types';
export interface UserFilters {
    role?: UserRole;
    status?: UserStatus;
    search?: string;
    includeInactive?: boolean;
}
export interface CreateUserData {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    document?: string;
    role: UserRole;
    avatarUrl?: string;
    password?: string;
}
export interface UpdateUserData {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    document?: string;
    status?: UserStatus;
    avatarUrl?: string;
}
export declare class UserService {
    getAllUsers(page?: number, limit?: number, filters?: UserFilters): Promise<ApiResponse<any[]>>;
    getUserById(id: string): Promise<ApiResponse<any>>;
    createUser(userData: CreateUserData): Promise<ApiResponse<any>>;
    updateUser(id: string, updateData: UpdateUserData): Promise<ApiResponse<any>>;
    deleteUser(id: string): Promise<ApiResponse<void>>;
    getCurrentUser(userId: string): Promise<ApiResponse<any>>;
    updateCurrentUser(userId: string, updateData: Partial<UpdateUserData>): Promise<ApiResponse<any>>;
    getUserAppointments(userId: string, status?: string, page?: number, limit?: number): Promise<ApiResponse<any[]>>;
    changeUserRole(userId: string, newRole: UserRole, adminUserId: string): Promise<ApiResponse<any>>;
    changeUserStatus(userId: string, newStatus: UserStatus, adminUserId: string): Promise<ApiResponse<any>>;
    getUserStats(userId: string): Promise<ApiResponse<any>>;
}
//# sourceMappingURL=user.service.d.ts.map