import { UserRole } from '@/models/enums/user-role.enum';
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
    timestamp: string;
}
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}
export interface emailConfig {
    from: {
        name: string;
        email: string;
    };
    templates: {
        welcome: {
            subject: string;
            template: string;
        };
        appointmentConfirmation: {
            subject: string;
            template: string;
        };
        appointmentReminder: {
            subject: string;
            template: string;
        };
        passwordReset: {
            subject: string;
            template: string;
        };
    };
}
export interface UploadedFile {
    fieldname: string;
    originalname: string;
    encoding: string;
    mimetype: string;
    buffer: Buffer;
    size: number;
}
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: UserRole;
        firstName: string;
        lastName: string;
    };
}
export interface BusinessHours {
    monday: DayHours;
    tuesday: DayHours;
    wednesday: DayHours;
    thursday: DayHours;
    friday: DayHours;
    saturday: DayHours;
    sunday: DayHours;
}
export interface DayHours {
    start: string;
    end: string;
    isActive: boolean;
}
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type Environment = 'development' | 'staging' | 'production' | 'test';
export interface DatabaseConfig {
    url: string;
    pool?: {
        min?: number;
        max?: number;
        idle?: number;
        acquire?: number;
    };
}
export interface CacheConfig {
    ttl: number;
    maxSize?: number;
}
export interface ValidationError {
    field: string;
    message: string;
    code: string;
}
export interface ValidationResult {
    isValid: boolean;
    errors: ValidationError[];
}
//# sourceMappingURL=global.types.d.ts.map