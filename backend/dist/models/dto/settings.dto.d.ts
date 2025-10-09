export interface BusinessHours {
    monday: DaySchedule;
    tuesday: DaySchedule;
    wednesday: DaySchedule;
    thursday: DaySchedule;
    friday: DaySchedule;
    saturday: DaySchedule;
    sunday: DaySchedule;
}
export interface DaySchedule {
    start: string;
    end: string;
    isActive: boolean;
}
export interface EmailSettings {
    confirmationEmail: boolean;
    reminderEmail: boolean;
    welcomeEmail: boolean;
    smtpHost?: string;
    smtpPort?: number;
    smtpUser?: string;
    smtpPass?: string;
}
export declare class UpdateBusinessSettingsDto {
    businessName?: string;
    address?: string;
    phone?: string;
    email?: string;
    logoUrl?: string;
    primaryColor?: string;
    secondaryColor?: string;
}
export declare class UpdateWorkingHoursDto {
    workingHours: BusinessHours;
}
export declare class UpdateEmailSettingsDto {
    confirmationEmail?: boolean;
    reminderEmail?: boolean;
    welcomeEmail?: boolean;
    smtpHost?: string;
    smtpPort?: string;
    smtpUser?: string;
    smtpPass?: string;
}
export declare class TestEmailDto {
    testEmail: string;
    emailType?: string;
}
export declare class BackupDto {
    includeData?: boolean;
    includeFiles?: boolean;
    format?: string;
}
export declare class RestoreDto {
    backupLocation: string;
    confirmRestore?: boolean;
}
export declare class SystemHealthDto {
    checkDatabase?: boolean;
    checkEmail?: boolean;
    checkStorage?: boolean;
}
export declare class MaintenanceDto {
    optimizeDatabase?: boolean;
    cleanTempFiles?: boolean;
    rebuildIndexes?: boolean;
    maintenanceMode?: string;
}
export declare class NotificationSettingsDto {
    pushNotifications?: boolean;
    smsNotifications?: boolean;
    emailNotifications?: boolean;
    preferences?: string;
}
export declare class SecuritySettingsDto {
    twoFactorAuth?: boolean;
    autoLockout?: boolean;
    passwordPolicy?: string;
    auditLogging?: boolean;
}
export declare class BrandingDto {
    brandName?: string;
    slogan?: string;
    websiteUrl?: string;
    brandColors?: string;
    fonts?: string;
}
export declare class IntegrationDto {
    paymentProvider?: string;
    paymentConfig?: string;
    emailProvider?: string;
    emailConfig?: string;
    calendarIntegration?: boolean;
}
export declare class SystemInfoDto {
    includeSystemInfo?: boolean;
    includeConfig?: boolean;
    includeStats?: boolean;
}
//# sourceMappingURL=settings.dto.d.ts.map