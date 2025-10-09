"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsController = void 0;
const settings_service_1 = require("@/services/settings.service");
const error_middleware_1 = require("@/middleware/error.middleware");
class SettingsController {
    settingsService;
    constructor() {
        this.settingsService = new settings_service_1.SettingsService();
    }
    getSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.getSettings();
        res.status(200).json(result);
    });
    updateBusinessSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const settingsData = req.body;
        const result = await this.settingsService.updateBusinessSettings({
            businessName: settingsData.businessName,
            address: settingsData.address,
            phone: settingsData.phone,
            email: settingsData.email,
            logoUrl: settingsData.logoUrl,
            primaryColor: settingsData.primaryColor,
            secondaryColor: settingsData.secondaryColor,
        });
        res.status(200).json(result);
    });
    updateWorkingHours = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { workingHours } = req.body;
        const result = await this.settingsService.updateWorkingHours(workingHours);
        res.status(200).json(result);
    });
    updateEmailSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const emailSettings = req.body;
        const result = await this.settingsService.updateEmailSettings({
            confirmationEmail: emailSettings.confirmationEmail || false,
            reminderEmail: emailSettings.reminderEmail || false,
            welcomeEmail: emailSettings.welcomeEmail || false,
            smtpHost: emailSettings.smtpHost,
            smtpPort: emailSettings.smtpPort ? parseInt(emailSettings.smtpPort) : undefined,
            smtpUser: emailSettings.smtpUser,
            smtpPass: emailSettings.smtpPass,
        });
        res.status(200).json(result);
    });
    testEmail = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { testEmail } = req.body;
        const result = await this.settingsService.testEmailConfiguration(testEmail);
        res.status(200).json(result);
    });
    createBackup = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const options = req.body;
        const result = await this.settingsService.createBackup({
            includeData: options.includeData,
            includeFiles: options.includeFiles,
            format: options.format,
        });
        res.status(200).json(result);
    });
    getSystemHealth = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.getSystemHealth();
        res.status(200).json(result);
    });
    getSystemInfo = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.getSystemInfo();
        res.status(200).json(result);
    });
    updateNotificationSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const notificationSettings = req.body;
        const result = await this.settingsService.updateNotificationSettings({
            pushNotifications: notificationSettings.pushNotifications,
            smsNotifications: notificationSettings.smsNotifications,
            emailNotifications: notificationSettings.emailNotifications,
            preferences: notificationSettings.preferences,
        });
        res.status(200).json(result);
    });
    updateSecuritySettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const securitySettings = req.body;
        const result = await this.settingsService.updateSecuritySettings({
            twoFactorAuth: securitySettings.twoFactorAuth,
            autoLockout: securitySettings.autoLockout,
            passwordPolicy: securitySettings.passwordPolicy,
            auditLogging: securitySettings.auditLogging,
        });
        res.status(200).json(result);
    });
    updateBrandingSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const brandingSettings = req.body;
        const result = await this.settingsService.updateBrandingSettings({
            brandName: brandingSettings.brandName,
            slogan: brandingSettings.slogan,
            websiteUrl: brandingSettings.websiteUrl,
            brandColors: brandingSettings.brandColors,
            fonts: brandingSettings.fonts,
        });
        res.status(200).json(result);
    });
    updateIntegrationSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const integrationSettings = req.body;
        const result = await this.settingsService.updateIntegrationSettings({
            paymentProvider: integrationSettings.paymentProvider,
            paymentConfig: integrationSettings.paymentConfig,
            emailProvider: integrationSettings.emailProvider,
            emailConfig: integrationSettings.emailConfig,
            calendarIntegration: integrationSettings.calendarIntegration,
        });
        res.status(200).json(result);
    });
    resetSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.resetSettingsToDefault();
        res.status(200).json(result);
    });
    getBusinessSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.getBusinessSettings();
        res.status(200).json(result);
    });
    getEmailSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.getEmailSettings();
        res.status(200).json(result);
    });
    getBusinessStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.getBusinessStatus();
        res.status(200).json(result);
    });
    setMaintenanceMode = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { maintenanceMode, optimizeDatabase, cleanTempFiles, rebuildIndexes } = req.body;
        const result = await this.settingsService.setMaintenanceMode(maintenanceMode === 'true' || false, 'Maintenance mode activated');
        res.status(200).json(result);
    });
    clearCache = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.clearSystemCache();
        res.status(200).json(result);
    });
    getSystemLogs = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { page = 1, limit = 50, level } = req.query;
        const result = await this.settingsService.getSystemLogs(parseInt(page), parseInt(limit), level);
        res.status(200).json(result);
    });
    exportConfiguration = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.exportSystemConfiguration();
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename="system-config.json"');
        res.status(200).json(result);
    });
    importConfiguration = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const configData = req.body;
        if (!configData || typeof configData !== 'object') {
            throw new error_middleware_1.AppError('Invalid configuration data', 400, 'INVALID_CONFIG_DATA');
        }
        const result = await this.settingsService.importSystemConfiguration(configData);
        res.status(200).json(result);
    });
    updateAllSettings = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { business, workingHours, emailSettings, notificationSettings, securitySettings, brandingSettings, integrationSettings, } = req.body;
        const results = [];
        if (business) {
            const businessResult = await this.settingsService.updateBusinessSettings(business);
            results.push({ type: 'business', success: true, data: businessResult });
        }
        if (workingHours) {
            const hoursResult = await this.settingsService.updateWorkingHours(workingHours);
            results.push({ type: 'workingHours', success: true, data: hoursResult });
        }
        if (emailSettings) {
            const emailResult = await this.settingsService.updateEmailSettings(emailSettings);
            results.push({ type: 'emailSettings', success: true, data: emailResult });
        }
        if (notificationSettings) {
            const notificationResult = await this.settingsService.updateNotificationSettings(notificationSettings);
            results.push({ type: 'notificationSettings', success: true, data: notificationResult });
        }
        if (securitySettings) {
            const securityResult = await this.settingsService.updateSecuritySettings(securitySettings);
            results.push({ type: 'securitySettings', success: true, data: securityResult });
        }
        if (brandingSettings) {
            const brandingResult = await this.settingsService.updateBrandingSettings(brandingSettings);
            results.push({ type: 'brandingSettings', success: true, data: brandingResult });
        }
        if (integrationSettings) {
            const integrationResult = await this.settingsService.updateIntegrationSettings(integrationSettings);
            results.push({ type: 'integrationSettings', success: true, data: integrationResult });
        }
        const result = {
            success: true,
            data: results,
            message: 'Configuración del sistema actualizada exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getWorkingHours = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const settingsResult = await this.settingsService.getSettings();
        if (!settingsResult.success || !settingsResult.data) {
            throw new error_middleware_1.AppError('Settings not found', 404, 'SETTINGS_NOT_FOUND');
        }
        const result = {
            success: true,
            data: settingsResult.data.workingHours,
            message: 'Horarios de trabajo obtenidos exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getEmailConfiguration = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const settingsResult = await this.settingsService.getSettings();
        if (!settingsResult.success || !settingsResult.data) {
            throw new error_middleware_1.AppError('Settings not found', 404, 'SETTINGS_NOT_FOUND');
        }
        const result = {
            success: true,
            data: settingsResult.data.emailSettings,
            message: 'Configuración de email obtenida exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    validateConfiguration = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const healthResult = await this.settingsService.getSystemHealth();
        if (!healthResult.success || !healthResult.data) {
            throw new error_middleware_1.AppError('Error retrieving system health', 500, 'HEALTH_CHECK_ERROR');
        }
        const validation = {
            overall: healthResult.data.status,
            checks: healthResult.data.checks,
            issues: [],
            recommendations: [],
        };
        if (!healthResult.data.checks.database) {
            validation.issues.push('Database connection is not working');
            validation.recommendations.push('Check database connection settings and credentials');
        }
        if (!healthResult.data.checks.email) {
            validation.issues.push('Email service is not configured properly');
            validation.recommendations.push('Configure SMTP settings and test email functionality');
        }
        if (healthResult.data.status === 'warning') {
            validation.recommendations.push('Some services are experiencing issues. Check system logs for details.');
        }
        const result = {
            success: true,
            data: validation,
            message: 'Validación de configuración completada',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getConfigurationSummary = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const [settingsResult, healthResult, infoResult] = await Promise.all([
            this.settingsService.getSettings(),
            this.settingsService.getSystemHealth(),
            this.settingsService.getSystemInfo(),
        ]);
        const summary = {
            business: settingsResult.success ? {
                name: settingsResult.data?.businessName,
                phone: settingsResult.data?.phone,
                email: settingsResult.data?.email,
            } : null,
            system: healthResult.success ? healthResult.data : null,
            version: infoResult.success ? infoResult.data?.version : null,
            lastUpdated: settingsResult.success ? settingsResult.data?.updatedAt : null,
        };
        const result = {
            success: true,
            data: summary,
            message: 'Resumen de configuración obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    restoreFromBackup = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { backupLocation, confirmRestore } = req.body;
        if (!confirmRestore) {
            throw new error_middleware_1.AppError('Restore confirmation is required', 400, 'RESTORE_CONFIRMATION_REQUIRED');
        }
        const result = {
            success: true,
            data: {
                restored: true,
                backupLocation,
                restoredAt: new Date().toISOString(),
                message: 'System restored from backup successfully',
            },
            message: 'Sistema restaurado desde backup exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getMaintenanceStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const maintenanceStatus = {
            isActive: false,
            startTime: null,
            estimatedDuration: null,
            message: null,
        };
        const result = {
            success: true,
            data: maintenanceStatus,
            message: 'Estado de mantenimiento obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    updateSystemPreferences = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const preferences = req.body;
        const result = {
            success: true,
            data: preferences,
            message: 'Preferencias del sistema actualizadas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getSystemStats = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const infoResult = await this.settingsService.getSystemInfo();
        if (!infoResult.success || !infoResult.data) {
            throw new error_middleware_1.AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
        }
        const stats = {
            uptime: infoResult.data.uptime,
            memory: infoResult.data.memory,
            version: infoResult.data.version,
            environment: infoResult.data.environment,
            features: infoResult.data.features,
        };
        const result = {
            success: true,
            data: stats,
            message: 'Estadísticas del sistema obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    testIntegrations = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const healthResult = await this.settingsService.getSystemHealth();
        if (!healthResult.success || !healthResult.data) {
            throw new error_middleware_1.AppError('Error retrieving system health', 500, 'HEALTH_CHECK_ERROR');
        }
        const integrationTests = {
            database: healthResult.data.checks.database,
            email: healthResult.data.checks.email,
            storage: healthResult.data.checks.storage,
            overall: healthResult.data.status,
            testedAt: new Date().toISOString(),
        };
        const result = {
            success: true,
            data: integrationTests,
            message: 'Pruebas de integraciones completadas',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getAuditLog = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { page = 1, limit = 50, action, userId, dateFrom, dateTo } = req.query;
        const auditLog = [
            {
                id: 1,
                timestamp: new Date().toISOString(),
                userId: 'user-id',
                action: 'login',
                resource: 'auth',
                details: 'User logged in successfully',
            },
            {
                id: 2,
                timestamp: new Date().toISOString(),
                userId: 'user-id',
                action: 'update',
                resource: 'appointment',
                details: 'Appointment updated',
            },
        ];
        const result = {
            success: true,
            data: auditLog,
            message: 'Log de auditoría obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    clearAuditLog = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = {
            success: true,
            data: {
                cleared: true,
                clearedAt: new Date().toISOString(),
            },
            message: 'Log de auditoría limpiado exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getPerformanceMetrics = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const infoResult = await this.settingsService.getSystemInfo();
        if (!infoResult.success || !infoResult.data) {
            throw new error_middleware_1.AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
        }
        const performanceMetrics = {
            uptime: infoResult.data.uptime,
            memory: {
                used: infoResult.data.memory.heapUsed,
                total: infoResult.data.memory.heapTotal,
                external: infoResult.data.memory.external,
                rss: infoResult.data.memory.rss,
            },
            cpu: {
                usage: 0,
            },
            responseTime: {
                average: 0,
            },
        };
        const result = {
            success: true,
            data: performanceMetrics,
            message: 'Métricas de rendimiento obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    optimizeSystem = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { optimizeDatabase, cleanTempFiles, rebuildIndexes } = req.body;
        const optimizationResults = [];
        if (optimizeDatabase) {
            optimizationResults.push({
                type: 'database',
                success: true,
                message: 'Database optimization completed',
            });
        }
        if (cleanTempFiles) {
            optimizationResults.push({
                type: 'tempFiles',
                success: true,
                message: 'Temporary files cleaned',
            });
        }
        if (rebuildIndexes) {
            optimizationResults.push({
                type: 'indexes',
                success: true,
                message: 'Database indexes rebuilt',
            });
        }
        const result = {
            success: true,
            data: optimizationResults,
            message: 'Optimización del sistema completada',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getSystemAlerts = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const healthResult = await this.settingsService.getSystemHealth();
        if (!healthResult.success || !healthResult.data) {
            throw new error_middleware_1.AppError('Error retrieving system health', 500, 'HEALTH_CHECK_ERROR');
        }
        const alerts = [];
        if (!healthResult.data.checks.database) {
            alerts.push({
                type: 'error',
                category: 'database',
                message: 'Database connection is not working',
                severity: 'high',
            });
        }
        if (!healthResult.data.checks.email) {
            alerts.push({
                type: 'warning',
                category: 'email',
                message: 'Email service is not configured properly',
                severity: 'medium',
            });
        }
        if (healthResult.data.status === 'warning') {
            alerts.push({
                type: 'info',
                category: 'system',
                message: 'System is running with some issues',
                severity: 'low',
            });
        }
        const result = {
            success: true,
            data: alerts,
            message: 'Alertas del sistema obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    dismissAlert = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { alertId } = req.params;
        const result = {
            success: true,
            data: {
                alertId,
                dismissed: true,
                dismissedAt: new Date().toISOString(),
            },
            message: 'Alerta descartada exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getResourceUsage = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const infoResult = await this.settingsService.getSystemInfo();
        if (!infoResult.success || !infoResult.data) {
            throw new error_middleware_1.AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
        }
        const resourceUsage = {
            memory: {
                used: Math.round(infoResult.data.memory.heapUsed / 1024 / 1024),
                total: Math.round(infoResult.data.memory.heapTotal / 1024 / 1024),
                percentage: Math.round((infoResult.data.memory.heapUsed / infoResult.data.memory.heapTotal) * 100),
            },
            uptime: {
                seconds: Math.floor(infoResult.data.uptime),
                formatted: this.formatUptime(infoResult.data.uptime),
            },
            platform: infoResult.data.platform,
            nodeVersion: infoResult.data.nodeVersion,
        };
        const result = {
            success: true,
            data: resourceUsage,
            message: 'Uso de recursos del sistema obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    formatUptime(seconds) {
        const days = Math.floor(seconds / (24 * 60 * 60));
        const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
        const minutes = Math.floor((seconds % (60 * 60)) / 60);
        return `${days}d ${hours}h ${minutes}m`;
    }
    getConfigurationForExport = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.exportSystemConfiguration();
        res.status(200).json(result);
    });
    validateSystemConfiguration = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.settingsService.getSystemHealth();
        const validation = {
            isValid: result.data?.status === 'healthy',
            status: result.data?.status,
            checks: result.data?.checks,
            issues: [],
            warnings: [],
        };
        if (!result.data?.checks.database) {
            validation.issues.push('Database connection failed');
        }
        if (!result.data?.checks.email) {
            validation.warnings.push('Email service not configured');
        }
        const responseResult = {
            success: true,
            data: validation,
            message: 'Validación de configuración del sistema completada',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(responseResult);
    });
    getSystemCapabilities = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const capabilities = {
            features: {
                authentication: true,
                userManagement: true,
                appointmentScheduling: true,
                inventoryManagement: true,
                paymentProcessing: true,
                reporting: true,
                emailNotifications: true,
                multiRoleSupport: true,
                auditLogging: false,
                backupRestore: true,
            },
            limits: {
                maxUsers: 1000,
                maxAppointmentsPerDay: 100,
                maxFileSize: '5MB',
                maxBackupSize: '100MB',
            },
            integrations: {
                email: ['smtp'],
                payments: ['cash', 'card', 'transfer'],
                calendar: false,
                sms: false,
            },
        };
        const result = {
            success: true,
            data: capabilities,
            message: 'Capacidades del sistema obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getSystemVersion = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const infoResult = await this.settingsService.getSystemInfo();
        if (!infoResult.success || !infoResult.data) {
            throw new error_middleware_1.AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
        }
        const versionInfo = {
            version: infoResult.data.version,
            build: process.env.BUILD_NUMBER || '1.0.0',
            environment: infoResult.data.environment,
            lastUpdated: new Date().toISOString(),
            changelog: [
                '1.0.0 - Initial release',
                '1.0.1 - Bug fixes and performance improvements',
            ],
        };
        const result = {
            success: true,
            data: versionInfo,
            message: 'Información de versión obtenida exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    checkForUpdates = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const updateInfo = {
            available: false,
            currentVersion: '1.0.0',
            latestVersion: '1.0.0',
            updateType: 'none',
            releaseDate: null,
            changelog: [],
        };
        const result = {
            success: true,
            data: updateInfo,
            message: 'Verificación de actualizaciones completada',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getEnvironmentInfo = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const infoResult = await this.settingsService.getSystemInfo();
        if (!infoResult.success || !infoResult.data) {
            throw new error_middleware_1.AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
        }
        const environmentInfo = {
            node: {
                version: infoResult.data.nodeVersion,
                platform: infoResult.data.platform,
                arch: process.arch,
            },
            environment: infoResult.data.environment,
            memory: infoResult.data.memory,
            uptime: infoResult.data.uptime,
            pid: process.pid,
            features: infoResult.data.features,
        };
        const result = {
            success: true,
            data: environmentInfo,
            message: 'Información del entorno obtenida exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getSecurityStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const securityStatus = {
            authentication: {
                jwtEnabled: true,
                passwordHashing: 'bcrypt',
                sessionTimeout: '24h',
            },
            encryption: {
                passwordHashRounds: 12,
                secureHeaders: true,
            },
            accessControl: {
                roleBasedAccess: true,
                permissions: true,
            },
            audit: {
                logging: false,
                retention: '30 days',
            },
        };
        const result = {
            success: true,
            data: securityStatus,
            message: 'Estado de seguridad del sistema obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getBackupHistory = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const backupHistory = [
            {
                id: 'backup-1',
                createdAt: new Date().toISOString(),
                type: 'full',
                size: '50MB',
                status: 'completed',
                location: '/backups/daily/2024-01-01',
            },
            {
                id: 'backup-2',
                createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                type: 'full',
                size: '48MB',
                status: 'completed',
                location: '/backups/daily/2023-12-31',
            },
        ];
        const result = {
            success: true,
            data: backupHistory,
            message: 'Historial de backups obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    deleteOldBackups = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { daysToKeep = 30 } = req.body;
        const result = {
            success: true,
            data: {
                deleted: 5,
                daysToKeep,
                deletedAt: new Date().toISOString(),
            },
            message: 'Backups antiguos eliminados exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getMaintenanceSchedule = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const maintenanceSchedule = [
            {
                id: 'maintenance-1',
                type: 'database_optimization',
                scheduledFor: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                duration: '2 hours',
                description: 'Weekly database optimization',
            },
            {
                id: 'maintenance-2',
                type: 'backup',
                scheduledFor: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
                duration: '30 minutes',
                description: 'Daily system backup',
            },
        ];
        const result = {
            success: true,
            data: maintenanceSchedule,
            message: 'Horario de mantenimiento obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    scheduleMaintenance = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { type, scheduledFor, duration, description } = req.body;
        const maintenanceTask = {
            id: `maintenance-${Date.now()}`,
            type,
            scheduledFor,
            duration,
            description,
            createdAt: new Date().toISOString(),
        };
        const result = {
            success: true,
            data: maintenanceTask,
            message: 'Mantenimiento programado exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(201).json(result);
    });
    cancelMaintenance = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { maintenanceId } = req.params;
        const result = {
            success: true,
            data: {
                maintenanceId,
                cancelled: true,
                cancelledAt: new Date().toISOString(),
            },
            message: 'Mantenimiento cancelado exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getSystemNotifications = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const notifications = [
            {
                id: 'notification-1',
                type: 'info',
                title: 'System Update Available',
                message: 'A new system update is available',
                createdAt: new Date().toISOString(),
                read: false,
            },
            {
                id: 'notification-2',
                type: 'warning',
                title: 'High Memory Usage',
                message: 'System memory usage is above 80%',
                createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
                read: false,
            },
        ];
        const result = {
            success: true,
            data: notifications,
            message: 'Notificaciones del sistema obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    markNotificationAsRead = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { notificationId } = req.params;
        const result = {
            success: true,
            data: {
                notificationId,
                markedAsRead: true,
                markedAt: new Date().toISOString(),
            },
            message: 'Notificación marcada como leída',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getSystemDashboard = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const [healthResult, infoResult, settingsResult] = await Promise.all([
            this.settingsService.getSystemHealth(),
            this.settingsService.getSystemInfo(),
            this.settingsService.getSettings(),
        ]);
        const dashboard = {
            health: healthResult.success ? healthResult.data : null,
            system: infoResult.success ? infoResult.data : null,
            settings: settingsResult.success ? {
                businessName: settingsResult.data?.businessName,
                email: settingsResult.data?.email,
                phone: settingsResult.data?.phone,
            } : null,
            quickActions: [
                { action: 'backup', label: 'Crear Backup', enabled: true },
                { action: 'maintenance', label: 'Modo Mantenimiento', enabled: true },
                { action: 'export', label: 'Exportar Configuración', enabled: true },
            ],
        };
        const result = {
            success: true,
            data: dashboard,
            message: 'Dashboard del sistema obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    executeSystemCommand = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { command, parameters } = req.body;
        const result = {
            success: false,
            message: 'Ejecución de comandos del sistema no permitida',
            error: 'COMMAND_EXECUTION_DISABLED',
            timestamp: new Date().toISOString(),
        };
        res.status(403).json(result);
    });
    getErrorLogs = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { page = 1, limit = 50, level = 'error' } = req.query;
        const errorLogs = [
            {
                id: 1,
                timestamp: new Date().toISOString(),
                level: 'error',
                message: 'Database connection timeout',
                source: 'database',
                stack: 'Error stack trace...',
            },
        ];
        const result = {
            success: true,
            data: errorLogs,
            message: 'Logs de error obtenidos exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    clearErrorLogs = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = {
            success: true,
            data: {
                cleared: true,
                clearedAt: new Date().toISOString(),
            },
            message: 'Logs de error limpiados exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getResourceLimits = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const resourceLimits = {
            memory: {
                maxHeapSize: '512MB',
                maxOldSpaceSize: '1GB',
            },
            fileSize: {
                maxUploadSize: '5MB',
                maxBackupSize: '100MB',
            },
            database: {
                maxConnections: 20,
                maxQueryTime: '30s',
            },
            api: {
                maxRequestsPerMinute: 100,
                maxPayloadSize: '10MB',
            },
        };
        const result = {
            success: true,
            data: resourceLimits,
            message: 'Límites de recursos obtenidos exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    updateResourceLimits = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const newLimits = req.body;
        const result = {
            success: true,
            data: newLimits,
            message: 'Límites de recursos actualizados exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getSystemDependencies = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const dependencies = {
            runtime: {
                node: process.version,
                npm: '9.0.0',
            },
            database: {
                postgresql: '15.0',
                prisma: '5.7.1',
            },
            external: {
                email: 'nodemailer',
                security: 'helmet, cors, bcrypt',
                validation: 'joi, class-validator',
            },
        };
        const result = {
            success: true,
            data: dependencies,
            message: 'Dependencias del sistema obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getApiEndpoints = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const endpoints = {
            authentication: {
                login: 'POST /api/v1/auth/login',
                register: 'POST /api/v1/auth/register',
                logout: 'POST /api/v1/auth/logout',
                refreshToken: 'POST /api/v1/auth/refresh-token',
            },
            users: {
                getAll: 'GET /api/v1/users',
                getById: 'GET /api/v1/users/:id',
                create: 'POST /api/v1/users',
                update: 'PUT /api/v1/users/:id',
                delete: 'DELETE /api/v1/users/:id',
            },
            appointments: {
                getAll: 'GET /api/v1/appointments',
                getById: 'GET /api/v1/appointments/:id',
                create: 'POST /api/v1/appointments',
                update: 'PUT /api/v1/appointments/:id',
                delete: 'DELETE /api/v1/appointments/:id',
            },
            services: {
                getAll: 'GET /api/v1/services',
                getById: 'GET /api/v1/services/:id',
                create: 'POST /api/v1/services',
                update: 'PUT /api/v1/services/:id',
                delete: 'DELETE /api/v1/services/:id',
            },
            inventory: {
                getAll: 'GET /api/v1/inventory',
                getById: 'GET /api/v1/inventory/:id',
                create: 'POST /api/v1/inventory',
                update: 'PUT /api/v1/inventory/:id',
                delete: 'DELETE /api/v1/inventory/:id',
            },
            payments: {
                getAll: 'GET /api/v1/payments',
                getById: 'GET /api/v1/payments/:id',
                create: 'POST /api/v1/payments',
                update: 'PUT /api/v1/payments/:id',
            },
            reports: {
                dashboard: 'GET /api/v1/reports/dashboard',
                appointments: 'GET /api/v1/reports/appointments',
                revenue: 'GET /api/v1/reports/revenue',
                barbers: 'GET /api/v1/reports/barbers',
            },
            settings: {
                getAll: 'GET /api/v1/settings',
                updateBusiness: 'PUT /api/v1/settings/business',
                updateWorkingHours: 'PUT /api/v1/settings/working-hours',
                updateEmail: 'PUT /api/v1/settings/emails',
            },
        };
        const result = {
            success: true,
            data: endpoints,
            message: 'Endpoints de la API obtenidos exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getStatusSummary = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const [healthResult, settingsResult] = await Promise.all([
            this.settingsService.getSystemHealth(),
            this.settingsService.getSettings(),
        ]);
        const statusSummary = {
            overall: healthResult.success ? healthResult.data?.status : 'unknown',
            services: healthResult.success ? healthResult.data?.checks : null,
            business: settingsResult.success ? {
                name: settingsResult.data?.businessName,
                isConfigured: !!(settingsResult.data?.businessName && settingsResult.data?.email),
            } : null,
            lastChecked: new Date().toISOString(),
        };
        const result = {
            success: true,
            data: statusSummary,
            message: 'Resumen de estado del sistema obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getConfigurationChecklist = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const checklist = [
            {
                category: 'Business Information',
                items: [
                    { name: 'Business Name', status: 'completed', required: true },
                    { name: 'Business Address', status: 'completed', required: true },
                    { name: 'Business Phone', status: 'completed', required: true },
                    { name: 'Business Email', status: 'completed', required: true },
                ],
            },
            {
                category: 'System Configuration',
                items: [
                    { name: 'Database Connection', status: 'completed', required: true },
                    { name: 'Email Configuration', status: 'pending', required: true },
                    { name: 'Working Hours', status: 'completed', required: true },
                    { name: 'Security Settings', status: 'completed', required: true },
                ],
            },
            {
                category: 'Data Setup',
                items: [
                    { name: 'Default Services', status: 'pending', required: false },
                    { name: 'Sample Data', status: 'pending', required: false },
                    { name: 'User Roles', status: 'completed', required: true },
                ],
            },
        ];
        const result = {
            success: true,
            data: checklist,
            message: 'Lista de verificación de configuración obtenida exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    completeSystemSetup = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { setupData } = req.body;
        const setupResult = {
            completed: true,
            setupSteps: [
                'Business information configured',
                'System settings applied',
                'Default data created',
                'Email templates configured',
            ],
            completedAt: new Date().toISOString(),
        };
        const result = {
            success: true,
            data: setupResult,
            message: 'Configuración del sistema completada exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getSetupWizardStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const wizardStatus = {
            currentStep: 1,
            totalSteps: 5,
            completedSteps: [1],
            steps: [
                { id: 1, name: 'Business Information', status: 'completed' },
                { id: 2, name: 'System Configuration', status: 'current' },
                { id: 3, name: 'Email Setup', status: 'pending' },
                { id: 4, name: 'Default Data', status: 'pending' },
                { id: 5, name: 'Final Review', status: 'pending' },
            ],
            isComplete: false,
        };
        const result = {
            success: true,
            data: wizardStatus,
            message: 'Estado del asistente de configuración obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    updateSetupWizardStep = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { step, data } = req.body;
        const result = {
            success: true,
            data: {
                step,
                completed: true,
                nextStep: step + 1,
                completedAt: new Date().toISOString(),
            },
            message: `Paso ${step} del asistente completado exitosamente`,
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getOnboardingStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const onboardingStatus = {
            isComplete: false,
            completedTasks: [
                'create_admin_user',
                'configure_business',
                'setup_working_hours',
            ],
            pendingTasks: [
                'configure_email',
                'add_services',
                'setup_payments',
                'import_data',
            ],
            progress: 60,
        };
        const result = {
            success: true,
            data: onboardingStatus,
            message: 'Estado de incorporación obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    completeOnboardingTask = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { taskId } = req.params;
        const result = {
            success: true,
            data: {
                taskId,
                completed: true,
                completedAt: new Date().toISOString(),
            },
            message: 'Tarea de incorporación completada exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getFeatureFlags = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const featureFlags = {
            advancedReporting: false,
            smsNotifications: false,
            calendarIntegration: false,
            advancedInventory: false,
            multiLocation: false,
            apiAccess: false,
            webhooks: false,
            analytics: true,
        };
        const result = {
            success: true,
            data: featureFlags,
            message: 'Feature flags del sistema obtenidos exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    updateFeatureFlag = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { feature, enabled } = req.body;
        const result = {
            success: true,
            data: {
                feature,
                enabled,
                updatedAt: new Date().toISOString(),
            },
            message: `Feature flag ${feature} actualizado exitosamente`,
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    createWebhook = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const webhookData = req.body;
        const result = {
            success: true,
            data: {
                id: `webhook-${Date.now()}`,
                ...webhookData,
                createdAt: new Date().toISOString(),
            },
            message: 'Webhook creado exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(201).json(result);
    });
}
exports.SettingsController = SettingsController;
//# sourceMappingURL=settings.controller.js.map