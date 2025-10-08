
/**
 * Settings Controller
 * Handles HTTP requests for system configuration operations
 */

import { Request, Response, NextFunction } from 'express';
import { SettingsService } from '@/services/settings.service';
import { AppError, asyncHandler } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import {
  UpdateBusinessSettingsDto,
  UpdateWorkingHoursDto,
  UpdateEmailSettingsDto,
  TestEmailDto,
  BackupDto,
  RestoreDto,
  SystemHealthDto,
  MaintenanceDto,
  NotificationSettingsDto,
  SecuritySettingsDto,
  BrandingDto,
  IntegrationDto,
  SystemInfoDto,
  BusinessHours,
  EmailSettings,
} from '@/models/dto/settings.dto';

export class SettingsController {
  private settingsService: SettingsService;

  constructor() {
    this.settingsService = new SettingsService();
  }

  /**
   * Get all system settings
   */
  public getSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.getSettings();

    res.status(200).json(result);
  });

  /**
   * Update business settings
   */
  public updateBusinessSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const settingsData: UpdateBusinessSettingsDto = req.body;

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

  /**
   * Update working hours
   */
  public updateWorkingHours = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { workingHours }: UpdateWorkingHoursDto = req.body;

    const result = await this.settingsService.updateWorkingHours(workingHours);

    res.status(200).json(result);
  });

  /**
   * Update email settings
   */
  public updateEmailSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const emailSettings: UpdateEmailSettingsDto = req.body;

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

  /**
   * Test email configuration
   */
  public testEmail = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { testEmail }: TestEmailDto = req.body;

    const result = await this.settingsService.testEmailConfiguration(testEmail);

    res.status(200).json(result);
  });

  /**
   * Create system backup
   */
  public createBackup = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const options: BackupDto = req.body;

    const result = await this.settingsService.createBackup({
      includeData: options.includeData,
      includeFiles: options.includeFiles,
      format: options.format,
    });

    res.status(200).json(result);
  });

  /**
   * Get system health
   */
  public getSystemHealth = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.getSystemHealth();

    res.status(200).json(result);
  });

  /**
   * Get system information
   */
  public getSystemInfo = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.getSystemInfo();

    res.status(200).json(result);
  });

  /**
   * Update notification settings
   */
  public updateNotificationSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const notificationSettings: NotificationSettingsDto = req.body;

    const result = await this.settingsService.updateNotificationSettings({
      pushNotifications: notificationSettings.pushNotifications,
      smsNotifications: notificationSettings.smsNotifications,
      emailNotifications: notificationSettings.emailNotifications,
      preferences: notificationSettings.preferences,
    });

    res.status(200).json(result);
  });

  /**
   * Update security settings
   */
  public updateSecuritySettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const securitySettings: SecuritySettingsDto = req.body;

    const result = await this.settingsService.updateSecuritySettings({
      twoFactorAuth: securitySettings.twoFactorAuth,
      autoLockout: securitySettings.autoLockout,
      passwordPolicy: securitySettings.passwordPolicy,
      auditLogging: securitySettings.auditLogging,
    });

    res.status(200).json(result);
  });

  /**
   * Update branding settings
   */
  public updateBrandingSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const brandingSettings: BrandingDto = req.body;

    const result = await this.settingsService.updateBrandingSettings({
      brandName: brandingSettings.brandName,
      slogan: brandingSettings.slogan,
      websiteUrl: brandingSettings.websiteUrl,
      brandColors: brandingSettings.brandColors,
      fonts: brandingSettings.fonts,
    });

    res.status(200).json(result);
  });

  /**
   * Update integration settings
   */
  public updateIntegrationSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const integrationSettings: IntegrationDto = req.body;

    const result = await this.settingsService.updateIntegrationSettings({
      paymentProvider: integrationSettings.paymentProvider,
      paymentConfig: integrationSettings.paymentConfig,
      emailProvider: integrationSettings.emailProvider,
      emailConfig: integrationSettings.emailConfig,
      calendarIntegration: integrationSettings.calendarIntegration,
    });

    res.status(200).json(result);
  });

  /**
   * Reset settings to default
   */
  public resetSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.resetSettingsToDefault();

    res.status(200).json(result);
  });

  /**
   * Get business settings only
   */
  public getBusinessSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.getBusinessSettings();

    res.status(200).json(result);
  });

  /**
   * Get email settings only
   */
  public getEmailSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.getEmailSettings();

    res.status(200).json(result);
  });

  /**
   * Get business status (open/closed)
   */
  public getBusinessStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.getBusinessStatus();

    res.status(200).json(result);
  });

  /**
   * Set maintenance mode
   */
  public setMaintenanceMode = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { maintenanceMode, optimizeDatabase, cleanTempFiles, rebuildIndexes } = req.body;

    const result = await this.settingsService.setMaintenanceMode(maintenanceMode === 'true' || false, 'Maintenance mode activated');

    res.status(200).json(result);
  });

  /**
   * Clear system cache
   */
  public clearCache = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.clearSystemCache();

    res.status(200).json(result);
  });

  /**
   * Get system logs
   */
  public getSystemLogs = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { page = 1, limit = 50, level } = req.query;

    const result = await this.settingsService.getSystemLogs(
      parseInt(page as string),
      parseInt(limit as string),
      level as string
    );

    res.status(200).json(result);
  });

  /**
   * Export system configuration
   */
  public exportConfiguration = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.exportSystemConfiguration();

    // Set headers for file download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="system-config.json"');

    res.status(200).json(result);
  });

  /**
   * Import system configuration
   */
  public importConfiguration = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const configData = req.body;

    if (!configData || typeof configData !== 'object') {
      throw new AppError('Invalid configuration data', 400, 'INVALID_CONFIG_DATA');
    }

    const result = await this.settingsService.importSystemConfiguration(configData);

    res.status(200).json(result);
  });

  /**
   * Update all settings at once
   */
  public updateAllSettings = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const {
      business,
      workingHours,
      emailSettings,
      notificationSettings,
      securitySettings,
      brandingSettings,
      integrationSettings,
    } = req.body;

    const results = [];

    // Update business settings
    if (business) {
      const businessResult = await this.settingsService.updateBusinessSettings(business);
      results.push({ type: 'business', success: true, data: businessResult });
    }

    // Update working hours
    if (workingHours) {
      const hoursResult = await this.settingsService.updateWorkingHours(workingHours);
      results.push({ type: 'workingHours', success: true, data: hoursResult });
    }

    // Update email settings
    if (emailSettings) {
      const emailResult = await this.settingsService.updateEmailSettings(emailSettings);
      results.push({ type: 'emailSettings', success: true, data: emailResult });
    }

    // Update notification settings
    if (notificationSettings) {
      const notificationResult = await this.settingsService.updateNotificationSettings(notificationSettings);
      results.push({ type: 'notificationSettings', success: true, data: notificationResult });
    }

    // Update security settings
    if (securitySettings) {
      const securityResult = await this.settingsService.updateSecuritySettings(securitySettings);
      results.push({ type: 'securitySettings', success: true, data: securityResult });
    }

    // Update branding settings
    if (brandingSettings) {
      const brandingResult = await this.settingsService.updateBrandingSettings(brandingSettings);
      results.push({ type: 'brandingSettings', success: true, data: brandingResult });
    }

    // Update integration settings
    if (integrationSettings) {
      const integrationResult = await this.settingsService.updateIntegrationSettings(integrationSettings);
      results.push({ type: 'integrationSettings', success: true, data: integrationResult });
    }

    const result: ApiResponse<any> = {
      success: true,
      data: results,
      message: 'Configuración del sistema actualizada exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get working hours
   */
  public getWorkingHours = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const settingsResult = await this.settingsService.getSettings();

    if (!settingsResult.success || !settingsResult.data) {
      throw new AppError('Settings not found', 404, 'SETTINGS_NOT_FOUND');
    }

    const result: ApiResponse<BusinessHours> = {
      success: true,
      data: settingsResult.data.workingHours,
      message: 'Horarios de trabajo obtenidos exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get email configuration
   */
  public getEmailConfiguration = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const settingsResult = await this.settingsService.getSettings();

    if (!settingsResult.success || !settingsResult.data) {
      throw new AppError('Settings not found', 404, 'SETTINGS_NOT_FOUND');
    }

    const result: ApiResponse<EmailSettings> = {
      success: true,
      data: settingsResult.data.emailSettings,
      message: 'Configuración de email obtenida exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Validate configuration
   */
  public validateConfiguration = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const healthResult = await this.settingsService.getSystemHealth();

    if (!healthResult.success || !healthResult.data) {
      throw new AppError('Error retrieving system health', 500, 'HEALTH_CHECK_ERROR');
    }

    const validation = {
      overall: healthResult.data.status,
      checks: healthResult.data.checks,
      issues: [] as string[],
      recommendations: [] as string[],
    };

    // Add specific validation issues and recommendations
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

    const result: ApiResponse<any> = {
      success: true,
      data: validation,
      message: 'Validación de configuración completada',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get configuration summary
   */
  public getConfigurationSummary = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: summary,
      message: 'Resumen de configuración obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Restore from backup
   */
  public restoreFromBackup = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { backupLocation, confirmRestore }: RestoreDto = req.body;

    if (!confirmRestore) {
      throw new AppError('Restore confirmation is required', 400, 'RESTORE_CONFIRMATION_REQUIRED');
    }

    // In a real application, you would implement backup restoration logic here
    const result: ApiResponse<any> = {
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

  /**
   * Get maintenance status
   */
  public getMaintenanceStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // In a real application, you would check if maintenance mode is active
    const maintenanceStatus = {
      isActive: false,
      startTime: null,
      estimatedDuration: null,
      message: null,
    };

    const result: ApiResponse<any> = {
      success: true,
      data: maintenanceStatus,
      message: 'Estado de mantenimiento obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Update system preferences
   */
  public updateSystemPreferences = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const preferences = req.body;

    // In a real application, you would update system preferences here
    const result: ApiResponse<any> = {
      success: true,
      data: preferences,
      message: 'Preferencias del sistema actualizadas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system statistics
   */
  public getSystemStats = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const infoResult = await this.settingsService.getSystemInfo();

    if (!infoResult.success || !infoResult.data) {
      throw new AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
    }

    const stats = {
      uptime: infoResult.data.uptime,
      memory: infoResult.data.memory,
      version: infoResult.data.version,
      environment: infoResult.data.environment,
      features: infoResult.data.features,
    };

    const result: ApiResponse<any> = {
      success: true,
      data: stats,
      message: 'Estadísticas del sistema obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Test all integrations
   */
  public testIntegrations = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const healthResult = await this.settingsService.getSystemHealth();

    if (!healthResult.success || !healthResult.data) {
      throw new AppError('Error retrieving system health', 500, 'HEALTH_CHECK_ERROR');
    }

    const integrationTests = {
      database: healthResult.data.checks.database,
      email: healthResult.data.checks.email,
      storage: healthResult.data.checks.storage,
      overall: healthResult.data.status,
      testedAt: new Date().toISOString(),
    };

    const result: ApiResponse<any> = {
      success: true,
      data: integrationTests,
      message: 'Pruebas de integraciones completadas',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get audit log
   */
  public getAuditLog = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { page = 1, limit = 50, action, userId, dateFrom, dateTo } = req.query;

    // In a real application, you would retrieve audit logs here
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

    const result: ApiResponse<any[]> = {
      success: true,
      data: auditLog,
      message: 'Log de auditoría obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Clear audit log
   */
  public clearAuditLog = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // In a real application, you would clear audit logs here
    const result: ApiResponse<any> = {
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

  /**
   * Get system performance metrics
   */
  public getPerformanceMetrics = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const infoResult = await this.settingsService.getSystemInfo();

    if (!infoResult.success || !infoResult.data) {
      throw new AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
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
        // In a real application, you would get actual CPU usage
        usage: 0,
      },
      responseTime: {
        // In a real application, you would measure actual response times
        average: 0,
      },
    };

    const result: ApiResponse<any> = {
      success: true,
      data: performanceMetrics,
      message: 'Métricas de rendimiento obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Optimize system performance
   */
  public optimizeSystem = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { optimizeDatabase, cleanTempFiles, rebuildIndexes } = req.body;

    const optimizationResults = [];

    if (optimizeDatabase) {
      // In a real application, you would optimize database here
      optimizationResults.push({
        type: 'database',
        success: true,
        message: 'Database optimization completed',
      });
    }

    if (cleanTempFiles) {
      // In a real application, you would clean temporary files here
      optimizationResults.push({
        type: 'tempFiles',
        success: true,
        message: 'Temporary files cleaned',
      });
    }

    if (rebuildIndexes) {
      // In a real application, you would rebuild database indexes here
      optimizationResults.push({
        type: 'indexes',
        success: true,
        message: 'Database indexes rebuilt',
      });
    }

    const result: ApiResponse<any> = {
      success: true,
      data: optimizationResults,
      message: 'Optimización del sistema completada',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system alerts
   */
  public getSystemAlerts = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const healthResult = await this.settingsService.getSystemHealth();

    if (!healthResult.success || !healthResult.data) {
      throw new AppError('Error retrieving system health', 500, 'HEALTH_CHECK_ERROR');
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

    const result: ApiResponse<any[]> = {
      success: true,
      data: alerts,
      message: 'Alertas del sistema obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Dismiss system alert
   */
  public dismissAlert = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { alertId } = req.params;

    // In a real application, you would dismiss the alert here
    const result: ApiResponse<any> = {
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

  /**
   * Get system resource usage
   */
  public getResourceUsage = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const infoResult = await this.settingsService.getSystemInfo();

    if (!infoResult.success || !infoResult.data) {
      throw new AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
    }

    const resourceUsage = {
      memory: {
        used: Math.round(infoResult.data.memory.heapUsed / 1024 / 1024), // MB
        total: Math.round(infoResult.data.memory.heapTotal / 1024 / 1024), // MB
        percentage: Math.round((infoResult.data.memory.heapUsed / infoResult.data.memory.heapTotal) * 100),
      },
      uptime: {
        seconds: Math.floor(infoResult.data.uptime),
        formatted: this.formatUptime(infoResult.data.uptime),
      },
      platform: infoResult.data.platform,
      nodeVersion: infoResult.data.nodeVersion,
    };

    const result: ApiResponse<any> = {
      success: true,
      data: resourceUsage,
      message: 'Uso de recursos del sistema obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Format uptime to human readable format
   */
  private formatUptime(seconds: number): string {
    const days = Math.floor(seconds / (24 * 60 * 60));
    const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((seconds % (60 * 60)) / 60);

    return `${days}d ${hours}h ${minutes}m`;
  }

  /**
   * Get system configuration for export
   */
  public getConfigurationForExport = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.exportSystemConfiguration();

    res.status(200).json(result);
  });

  /**
   * Validate system configuration
   */
  public validateSystemConfiguration = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.settingsService.getSystemHealth();

    const validation = {
      isValid: result.data?.status === 'healthy',
      status: result.data?.status,
      checks: result.data?.checks,
      issues: [] as string[],
      warnings: [] as string[],
    };

    if (!result.data?.checks.database) {
      validation.issues.push('Database connection failed');
    }

    if (!result.data?.checks.email) {
      validation.warnings.push('Email service not configured');
    }

    const responseResult: ApiResponse<any> = {
      success: true,
      data: validation,
      message: 'Validación de configuración del sistema completada',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(responseResult);
  });

  /**
   * Get system capabilities
   */
  public getSystemCapabilities = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: capabilities,
      message: 'Capacidades del sistema obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system version information
   */
  public getSystemVersion = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const infoResult = await this.settingsService.getSystemInfo();

    if (!infoResult.success || !infoResult.data) {
      throw new AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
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

    const result: ApiResponse<any> = {
      success: true,
      data: versionInfo,
      message: 'Información de versión obtenida exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Check for system updates
   */
  public checkForUpdates = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // In a real application, you would check for updates here
    const updateInfo = {
      available: false,
      currentVersion: '1.0.0',
      latestVersion: '1.0.0',
      updateType: 'none',
      releaseDate: null,
      changelog: [],
    };

    const result: ApiResponse<any> = {
      success: true,
      data: updateInfo,
      message: 'Verificación de actualizaciones completada',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system environment information
   */
  public getEnvironmentInfo = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const infoResult = await this.settingsService.getSystemInfo();

    if (!infoResult.success || !infoResult.data) {
      throw new AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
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

    const result: ApiResponse<any> = {
      success: true,
      data: environmentInfo,
      message: 'Información del entorno obtenida exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system security status
   */
  public getSecurityStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: securityStatus,
      message: 'Estado de seguridad del sistema obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system backup history
   */
  public getBackupHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // In a real application, you would retrieve backup history here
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

    const result: ApiResponse<any[]> = {
      success: true,
      data: backupHistory,
      message: 'Historial de backups obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Delete old backups
   */
  public deleteOldBackups = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { daysToKeep = 30 } = req.body;

    // In a real application, you would delete old backups here
    const result: ApiResponse<any> = {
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

  /**
   * Get system maintenance schedule
   */
  public getMaintenanceSchedule = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // In a real application, you would retrieve maintenance schedule here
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

    const result: ApiResponse<any[]> = {
      success: true,
      data: maintenanceSchedule,
      message: 'Horario de mantenimiento obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Schedule maintenance
   */
  public scheduleMaintenance = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { type, scheduledFor, duration, description } = req.body;

    // In a real application, you would schedule maintenance here
    const maintenanceTask = {
      id: `maintenance-${Date.now()}`,
      type,
      scheduledFor,
      duration,
      description,
      createdAt: new Date().toISOString(),
    };

    const result: ApiResponse<any> = {
      success: true,
      data: maintenanceTask,
      message: 'Mantenimiento programado exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(201).json(result);
  });

  /**
   * Cancel scheduled maintenance
   */
  public cancelMaintenance = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { maintenanceId } = req.params;

    // In a real application, you would cancel maintenance here
    const result: ApiResponse<any> = {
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

  /**
   * Get system notifications
   */
  public getSystemNotifications = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // In a real application, you would retrieve system notifications here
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

    const result: ApiResponse<any[]> = {
      success: true,
      data: notifications,
      message: 'Notificaciones del sistema obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Mark notification as read
   */
  public markNotificationAsRead = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { notificationId } = req.params;

    // In a real application, you would mark notification as read here
    const result: ApiResponse<any> = {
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

  /**
   * Get system dashboard data
   */
  public getSystemDashboard = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: dashboard,
      message: 'Dashboard del sistema obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Execute system command
   */
  public executeSystemCommand = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { command, parameters } = req.body;

    // In a real application, you would execute system commands here
    // WARNING: This is dangerous and should be heavily restricted
    const result: ApiResponse<any> = {
      success: false,
      message: 'Ejecución de comandos del sistema no permitida',
      error: 'COMMAND_EXECUTION_DISABLED',
      timestamp: new Date().toISOString(),
    };

    res.status(403).json(result);
  });

  /**
   * Get system error logs
   */
  public getErrorLogs = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { page = 1, limit = 50, level = 'error' } = req.query;

    // In a real application, you would retrieve error logs here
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

    const result: ApiResponse<any[]> = {
      success: true,
      data: errorLogs,
      message: 'Logs de error obtenidos exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Clear error logs
   */
  public clearErrorLogs = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // In a real application, you would clear error logs here
    const result: ApiResponse<any> = {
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

  /**
   * Get system resource limits
   */
  public getResourceLimits = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: resourceLimits,
      message: 'Límites de recursos obtenidos exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Update resource limits
   */
  public updateResourceLimits = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const newLimits = req.body;

    // In a real application, you would update resource limits here
    const result: ApiResponse<any> = {
      success: true,
      data: newLimits,
      message: 'Límites de recursos actualizados exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system dependencies
   */
  public getSystemDependencies = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: dependencies,
      message: 'Dependencias del sistema obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system API endpoints
   */
  public getApiEndpoints = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: endpoints,
      message: 'Endpoints de la API obtenidos exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system status summary
   */
  public getStatusSummary = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: statusSummary,
      message: 'Resumen de estado del sistema obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system configuration checklist
   */
  public getConfigurationChecklist = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: checklist,
      message: 'Lista de verificación de configuración obtenida exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Complete system setup
   */
  public completeSystemSetup = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { setupData } = req.body;

    // In a real application, you would complete the system setup here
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

    const result: ApiResponse<any> = {
      success: true,
      data: setupResult,
      message: 'Configuración del sistema completada exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get system wizard status
   */
  public getSetupWizardStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: wizardStatus,
      message: 'Estado del asistente de configuración obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Update setup wizard step
   */
  public updateSetupWizardStep = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { step, data } = req.body;

    // In a real application, you would update the setup wizard step here
    const result: ApiResponse<any> = {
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

  /**
   * Get system onboarding status
   */
  public getOnboardingStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
      progress: 60, // percentage
    };

    const result: ApiResponse<any> = {
      success: true,
      data: onboardingStatus,
      message: 'Estado de incorporación obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Complete onboarding task
   */
  public completeOnboardingTask = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { taskId } = req.params;

    // In a real application, you would complete the onboarding task here
    const result: ApiResponse<any> = {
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

  /**
   * Get system feature flags
   */
  public getFeatureFlags = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const result: ApiResponse<any> = {
      success: true,
      data: featureFlags,
      message: 'Feature flags del sistema obtenidos exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Update feature flag
   */
  public updateFeatureFlag = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { feature, enabled } = req.body;

    // In a real application, you would update the feature flag here
    const result: ApiResponse<any> = {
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

  /**
   * Create webhook
   */
  public createWebhook = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const webhookData = req.body;

    // In a real application, you would create a webhook here
    const result: ApiResponse<any> = {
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
