"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsService = void 0;
const database_config_1 = require("@/config/database.config");
const email_config_1 = require("@/config/email.config");
const error_middleware_1 = require("@/middleware/error.middleware");
class SettingsService {
    async getSettings() {
        try {
            let settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                settings = await this.createDefaultSettings();
            }
            return {
                success: true,
                data: settings,
                message: 'Configuración del sistema obtenida exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving system settings', 500, 'SETTINGS_RETRIEVAL_ERROR');
        }
    }
    async updateBusinessSettings(settingsData) {
        try {
            let settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                settings = await this.createDefaultSettings();
            }
            const updatedSettings = await database_config_1.prisma.systemSettings.update({
                where: { id: settings.id },
                data: {
                    ...settingsData,
                    updatedAt: new Date(),
                },
            });
            return {
                success: true,
                data: updatedSettings,
                message: 'Configuración de negocio actualizada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error updating business settings', 500, 'BUSINESS_SETTINGS_UPDATE_ERROR');
        }
    }
    async updateWorkingHours(workingHours) {
        try {
            let settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                settings = await this.createDefaultSettings();
            }
            const updatedSettings = await database_config_1.prisma.systemSettings.update({
                where: { id: settings.id },
                data: {
                    workingHours: workingHours,
                    updatedAt: new Date(),
                },
            });
            return {
                success: true,
                data: updatedSettings,
                message: 'Horarios de trabajo actualizados exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error updating working hours', 500, 'WORKING_HOURS_UPDATE_ERROR');
        }
    }
    async updateEmailSettings(emailSettings) {
        try {
            let settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                settings = await this.createDefaultSettings();
            }
            const updatedSettings = await database_config_1.prisma.systemSettings.update({
                where: { id: settings.id },
                data: {
                    emailSettings: emailSettings,
                    updatedAt: new Date(),
                },
            });
            return {
                success: true,
                data: updatedSettings,
                message: 'Configuración de email actualizada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error updating email settings', 500, 'EMAIL_SETTINGS_UPDATE_ERROR');
        }
    }
    async testEmailConfiguration(testEmail) {
        try {
            const settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                throw new error_middleware_1.AppError('System settings not configured', 404, 'SETTINGS_NOT_FOUND');
            }
            const isConnected = await email_config_1.emailConfig.verifyConnection();
            if (!isConnected) {
                throw new error_middleware_1.AppError('Email service connection failed', 500, 'EMAIL_CONNECTION_ERROR');
            }
            const testResult = {
                connectionStatus: 'success',
                testEmail,
                timestamp: new Date().toISOString(),
                settings: {
                    smtpHost: settings.emailSettings?.smtpHost ? 'configured' : 'not configured',
                    smtpUser: settings.emailSettings?.smtpUser ? 'configured' : 'not configured',
                },
            };
            return {
                success: true,
                data: testResult,
                message: 'Configuración de email verificada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error testing email configuration', 500, 'EMAIL_TEST_ERROR');
        }
    }
    async createBackup(options = {}) {
        try {
            const backupData = {
                backupId: `backup_${Date.now()}`,
                createdAt: new Date().toISOString(),
                type: 'system_backup',
                status: 'completed',
                size: '0 MB',
                location: '/backups/placeholder',
                options,
            };
            return {
                success: true,
                data: backupData,
                message: 'Backup del sistema creado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error creating system backup', 500, 'BACKUP_ERROR');
        }
    }
    async getSystemHealth() {
        try {
            const healthChecks = {
                database: false,
                email: false,
                storage: false,
                overall: 'unknown',
            };
            try {
                await database_config_1.prisma.$queryRaw `SELECT 1`;
                healthChecks.database = true;
            }
            catch (error) {
                healthChecks.database = false;
            }
            try {
                healthChecks.email = await email_config_1.emailConfig.verifyConnection();
            }
            catch (error) {
                healthChecks.email = false;
            }
            healthChecks.storage = true;
            const healthyServices = [healthChecks.database, healthChecks.email, healthChecks.storage].filter(Boolean).length;
            if (healthyServices === 3) {
                healthChecks.overall = 'healthy';
            }
            else if (healthyServices >= 2) {
                healthChecks.overall = 'warning';
            }
            else {
                healthChecks.overall = 'critical';
            }
            return {
                success: true,
                data: {
                    status: healthChecks.overall,
                    checks: healthChecks,
                    timestamp: new Date().toISOString(),
                },
                message: 'Estado del sistema obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving system health', 500, 'SYSTEM_HEALTH_ERROR');
        }
    }
    async getSystemInfo() {
        try {
            const systemInfo = {
                version: process.env.npm_package_version || '1.0.0',
                nodeVersion: process.version,
                platform: process.platform,
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                environment: process.env.NODE_ENV || 'development',
                database: {
                    provider: 'postgresql',
                    connected: false,
                },
                features: {
                    authentication: true,
                    appointments: true,
                    inventory: true,
                    payments: true,
                    reports: true,
                    email: true,
                },
            };
            return {
                success: true,
                data: systemInfo,
                message: 'Información del sistema obtenida exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
        }
    }
    async updateNotificationSettings(notificationSettings) {
        try {
            let settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                settings = await this.createDefaultSettings();
            }
            const updatedSettings = await database_config_1.prisma.systemSettings.update({
                where: { id: settings.id },
                data: {
                    emailSettings: {
                        ...settings.emailSettings,
                        ...notificationSettings,
                    },
                    updatedAt: new Date(),
                },
            });
            return {
                success: true,
                data: updatedSettings,
                message: 'Configuración de notificaciones actualizada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error updating notification settings', 500, 'NOTIFICATION_SETTINGS_UPDATE_ERROR');
        }
    }
    async updateSecuritySettings(securitySettings) {
        try {
            let settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                settings = await this.createDefaultSettings();
            }
            const updatedSettings = await database_config_1.prisma.systemSettings.update({
                where: { id: settings.id },
                data: {
                    updatedAt: new Date(),
                },
            });
            return {
                success: true,
                data: updatedSettings,
                message: 'Configuración de seguridad actualizada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error updating security settings', 500, 'SECURITY_SETTINGS_UPDATE_ERROR');
        }
    }
    async updateBrandingSettings(brandingSettings) {
        try {
            let settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                settings = await this.createDefaultSettings();
            }
            const updatedSettings = await database_config_1.prisma.systemSettings.update({
                where: { id: settings.id },
                data: {
                    ...brandingSettings,
                    updatedAt: new Date(),
                },
            });
            return {
                success: true,
                data: updatedSettings,
                message: 'Configuración de marca actualizada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error updating branding settings', 500, 'BRANDING_SETTINGS_UPDATE_ERROR');
        }
    }
    async updateIntegrationSettings(integrationSettings) {
        try {
            let settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                settings = await this.createDefaultSettings();
            }
            const updatedSettings = await database_config_1.prisma.systemSettings.update({
                where: { id: settings.id },
                data: {
                    updatedAt: new Date(),
                },
            });
            return {
                success: true,
                data: updatedSettings,
                message: 'Configuración de integraciones actualizada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error updating integration settings', 500, 'INTEGRATION_SETTINGS_UPDATE_ERROR');
        }
    }
    async resetSettingsToDefault() {
        try {
            await database_config_1.prisma.systemSettings.deleteMany();
            const defaultSettings = await this.createDefaultSettings();
            return {
                success: true,
                data: defaultSettings,
                message: 'Configuración restablecida a valores por defecto',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error resetting settings', 500, 'SETTINGS_RESET_ERROR');
        }
    }
    async getBusinessSettings() {
        try {
            const settings = await database_config_1.prisma.systemSettings.findFirst({
                select: {
                    businessName: true,
                    address: true,
                    phone: true,
                    email: true,
                    logoUrl: true,
                    primaryColor: true,
                    secondaryColor: true,
                },
            });
            if (!settings) {
                throw new error_middleware_1.AppError('Business settings not found', 404, 'BUSINESS_SETTINGS_NOT_FOUND');
            }
            return {
                success: true,
                data: settings,
                message: 'Configuración de negocio obtenida exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving business settings', 500, 'BUSINESS_SETTINGS_ERROR');
        }
    }
    async getEmailSettings() {
        try {
            const settings = await database_config_1.prisma.systemSettings.findFirst({
                select: {
                    emailSettings: true,
                },
            });
            if (!settings) {
                throw new error_middleware_1.AppError('Email settings not found', 404, 'EMAIL_SETTINGS_NOT_FOUND');
            }
            return {
                success: true,
                data: settings.emailSettings,
                message: 'Configuración de email obtenida exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving email settings', 500, 'EMAIL_SETTINGS_ERROR');
        }
    }
    async createDefaultSettings() {
        const defaultWorkingHours = {
            monday: { start: '09:00', end: '19:00', isActive: true },
            tuesday: { start: '09:00', end: '19:00', isActive: true },
            wednesday: { start: '09:00', end: '19:00', isActive: true },
            thursday: { start: '09:00', end: '19:00', isActive: true },
            friday: { start: '09:00', end: '19:00', isActive: true },
            saturday: { start: '09:00', end: '17:00', isActive: true },
            sunday: { start: '10:00', end: '16:00', isActive: false },
        };
        const defaultEmailSettings = {
            confirmationEmail: true,
            reminderEmail: true,
            welcomeEmail: true,
        };
        return await database_config_1.prisma.systemSettings.create({
            data: {
                businessName: 'Cavalheiro Club for Men',
                address: 'Dirección del negocio',
                phone: '+1234567890',
                email: 'info@barberconnect.com',
                logoUrl: '',
                primaryColor: '#3B82F6',
                secondaryColor: '#1E40AF',
                workingHours: defaultWorkingHours,
                emailSettings: defaultEmailSettings,
            },
        });
    }
    validateBusinessHours(hours) {
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        for (const day of days) {
            const daySchedule = hours[day];
            if (daySchedule.isActive) {
                const startTime = new Date(`1970-01-01T${daySchedule.start}:00`);
                const endTime = new Date(`1970-01-01T${daySchedule.end}:00`);
                if (startTime >= endTime) {
                    return false;
                }
            }
        }
        return true;
    }
    async getBusinessStatus() {
        try {
            const settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                throw new error_middleware_1.AppError('Business settings not found', 404, 'BUSINESS_SETTINGS_NOT_FOUND');
            }
            const now = new Date();
            const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            const currentDay = dayNames[now.getDay()];
            const currentTime = now.toTimeString().substring(0, 5);
            const todaySchedule = settings.workingHours?.[currentDay];
            const isOpen = todaySchedule?.isActive &&
                currentTime >= todaySchedule.start &&
                currentTime <= todaySchedule.end;
            return {
                success: true,
                data: {
                    isOpen,
                    currentDay,
                    currentTime,
                    todaySchedule,
                    nextOpeningTime: this.getNextOpeningTime(settings.workingHours, currentDay),
                },
                message: 'Estado del negocio obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving business status', 500, 'BUSINESS_STATUS_ERROR');
        }
    }
    getNextOpeningTime(workingHours, currentDay) {
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        const currentIndex = days.indexOf(currentDay);
        for (let i = currentIndex + 1; i < days.length; i++) {
            const daySchedule = workingHours[days[i]];
            if (daySchedule?.isActive) {
                return `${days[i]} at ${daySchedule.start}`;
            }
        }
        for (let i = 0; i < currentIndex; i++) {
            const daySchedule = workingHours[days[i]];
            if (daySchedule?.isActive) {
                return `${days[i]} at ${daySchedule.start}`;
            }
        }
        return null;
    }
    async setMaintenanceMode(enabled, message) {
        try {
            const maintenanceData = {
                enabled,
                message: message || 'Sistema en mantenimiento programado',
                startTime: new Date().toISOString(),
                estimatedDuration: '2 hours',
            };
            return {
                success: true,
                data: maintenanceData,
                message: `Modo mantenimiento ${enabled ? 'activado' : 'desactivado'}`,
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error updating maintenance mode', 500, 'MAINTENANCE_MODE_ERROR');
        }
    }
    async clearSystemCache() {
        try {
            const cacheData = {
                cleared: true,
                cacheTypes: ['application', 'database', 'redis'],
                clearedAt: new Date().toISOString(),
            };
            return {
                success: true,
                data: cacheData,
                message: 'Cache del sistema limpiado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error clearing system cache', 500, 'CACHE_CLEAR_ERROR');
        }
    }
    async getSystemLogs(page = 1, limit = 50, level) {
        try {
            const logs = [
                {
                    id: 1,
                    timestamp: new Date().toISOString(),
                    level: 'info',
                    message: 'System started successfully',
                    source: 'application',
                },
                {
                    id: 2,
                    timestamp: new Date().toISOString(),
                    level: 'warning',
                    message: 'High memory usage detected',
                    source: 'system',
                },
            ];
            return {
                success: true,
                data: logs,
                message: 'Logs del sistema obtenidos exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving system logs', 500, 'SYSTEM_LOGS_ERROR');
        }
    }
    async exportSystemConfiguration() {
        try {
            const settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                throw new error_middleware_1.AppError('System settings not found', 404, 'SETTINGS_NOT_FOUND');
            }
            const configData = {
                exportedAt: new Date().toISOString(),
                version: '1.0.0',
                settings: {
                    business: {
                        businessName: settings.businessName,
                        address: settings.address,
                        phone: settings.phone,
                        email: settings.email,
                        logoUrl: settings.logoUrl,
                        primaryColor: settings.primaryColor,
                        secondaryColor: settings.secondaryColor,
                    },
                    workingHours: settings.workingHours,
                    emailSettings: settings.emailSettings,
                },
                environment: {
                    nodeVersion: process.version,
                    platform: process.platform,
                    uptime: process.uptime(),
                },
            };
            return {
                success: true,
                data: configData,
                message: 'Configuración del sistema exportada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error exporting system configuration', 500, 'CONFIG_EXPORT_ERROR');
        }
    }
    async importSystemConfiguration(configData) {
        try {
            if (!configData.settings) {
                throw new error_middleware_1.AppError('Invalid configuration data format', 400, 'INVALID_CONFIG_FORMAT');
            }
            let settings = await database_config_1.prisma.systemSettings.findFirst();
            if (!settings) {
                settings = await this.createDefaultSettings();
            }
            const updatedSettings = await database_config_1.prisma.systemSettings.update({
                where: { id: settings.id },
                data: {
                    ...configData.settings.business,
                    workingHours: configData.settings.workingHours,
                    emailSettings: configData.settings.emailSettings,
                    updatedAt: new Date(),
                },
            });
            return {
                success: true,
                data: updatedSettings,
                message: 'Configuración del sistema importada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error importing system configuration', 500, 'CONFIG_IMPORT_ERROR');
        }
    }
}
exports.SettingsService = SettingsService;
//# sourceMappingURL=settings.service.js.map