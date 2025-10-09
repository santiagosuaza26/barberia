import { UserRole, UserStatus } from '@/models/enums/user-role.enum';
export declare class CreateUserDto {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    document?: string;
    role: UserRole;
    avatarUrl?: string;
}
export declare class UpdateUserDto {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    document?: string;
    status?: UserStatus;
    avatarUrl?: string;
}
export declare class UpdateProfileDto {
    firstName?: string;
    lastName?: string;
    phone?: string;
    document?: string;
    avatarUrl?: string;
}
export declare class UserQueryDto {
    role?: UserRole;
    status?: UserStatus;
    search?: string;
    includeInactive?: boolean;
}
export declare class UserParamsDto {
    id: string;
}
export declare class UserAppointmentsDto {
    id: string;
    status?: string;
}
export declare class ChangeUserRoleDto {
    role: UserRole;
}
export declare class ChangeUserStatusDto {
    status: UserStatus;
}
//# sourceMappingURL=user.dto.d.ts.map