import { ApiResponse } from '@/types/global.types';
import { BusinessHours, EmailSettings } from '@/models/dto/settings.dto';
export declare class SettingsService {
    getSettings(): Promise<ApiResponse<any>>;
    updateBusinessSettings(settingsData: {
        businessName?: string;
        address?: string;
        phone?: string;
        email?: string;
        logoUrl?: string;
        primaryColor?: string;
        secondaryColor?: string;
    }): Promise<ApiResponse<any>>;
    updateWorkingHours(workingHours: BusinessHours): Promise<ApiResponse<any>>;
    updateEmailSettings(emailSettings: EmailSettings): Promise<ApiResponse<any>>;
    testEmailConfiguration(testEmail: string): Promise<ApiResponse<any>>;
    createBackup(options?: {
        includeData?: boolean;
        includeFiles?: boolean;
        format?: string;
    }): Promise<ApiResponse<any>>;
    getSystemHealth(): Promise<ApiResponse<any>>;
    getSystemInfo(): Promise<ApiResponse<any>>;
    updateNotificationSettings(notificationSettings: any): Promise<ApiResponse<any>>;
    updateSecuritySettings(securitySettings: any): Promise<ApiResponse<any>>;
    updateBrandingSettings(brandingSettings: any): Promise<ApiResponse<any>>;
    updateIntegrationSettings(integrationSettings: any): Promise<ApiResponse<any>>;
    resetSettingsToDefault(): Promise<ApiResponse<any>>;
    getBusinessSettings(): Promise<ApiResponse<any>>;
    getEmailSettings(): Promise<ApiResponse<any>>;
    private createDefaultSettings;
    private validateBusinessHours;
    getBusinessStatus(): Promise<ApiResponse<any>>;
    private getNextOpeningTime;
    setMaintenanceMode(enabled: boolean, message?: string): Promise<ApiResponse<any>>;
    clearSystemCache(): Promise<ApiResponse<any>>;
    getSystemLogs(page?: number, limit?: number, level?: string): Promise<ApiResponse<any[]>>;
    exportSystemConfiguration(): Promise<ApiResponse<any>>;
    importSystemConfiguration(configData: any): Promise<ApiResponse<any>>;
}
//# sourceMappingURL=settings.service.d.ts.map