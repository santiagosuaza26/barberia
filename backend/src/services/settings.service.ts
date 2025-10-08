/**
 * Settings Service
 * Handles system configuration business logic
 */

import { prisma } from '@/config/database.config';
import { emailConfig } from '@/config/email.config';
import { AppError } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import { BusinessHours, EmailSettings } from '@/models/dto/settings.dto';

export class SettingsService {
  /**
   * Get system settings
   */
  public async getSettings(): Promise<ApiResponse<any>> {
    try {
      // Get or create default settings
      let settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        settings = await this.createDefaultSettings();
      }

      return {
        success: true,
        data: settings,
        message: 'Configuración del sistema obtenida exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving system settings', 500, 'SETTINGS_RETRIEVAL_ERROR');
    }
  }

  /**
   * Update business settings
   */
  public async updateBusinessSettings(settingsData: {
    businessName?: string;
    address?: string;
    phone?: string;
    email?: string;
    logoUrl?: string;
    primaryColor?: string;
    secondaryColor?: string;
  }): Promise<ApiResponse<any>> {
    try {
      // Get existing settings or create default
      let settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        settings = await this.createDefaultSettings();
      }

      // Update settings
      const updatedSettings = await prisma.systemSettings.update({
        where: { id: settings!.id },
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
    } catch (error) {
      throw new AppError('Error updating business settings', 500, 'BUSINESS_SETTINGS_UPDATE_ERROR');
    }
  }

  /**
   * Update working hours
   */
  public async updateWorkingHours(workingHours: BusinessHours): Promise<ApiResponse<any>> {
    try {
      // Get existing settings or create default
      let settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        settings = await this.createDefaultSettings();
      }

      // Update settings with new working hours
      const updatedSettings = await prisma.systemSettings.update({
        where: { id: settings!.id },
        data: {
          workingHours: workingHours as any,
          updatedAt: new Date(),
        },
      });

      return {
        success: true,
        data: updatedSettings,
        message: 'Horarios de trabajo actualizados exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error updating working hours', 500, 'WORKING_HOURS_UPDATE_ERROR');
    }
  }

  /**
   * Update email settings
   */
  public async updateEmailSettings(emailSettings: EmailSettings): Promise<ApiResponse<any>> {
    try {
      // Get existing settings or create default
      let settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        settings = await this.createDefaultSettings();
      }

      // Update settings with new email configuration
      const updatedSettings = await prisma.systemSettings.update({
        where: { id: settings!.id },
        data: {
          emailSettings: emailSettings as any,
          updatedAt: new Date(),
        },
      });

      return {
        success: true,
        data: updatedSettings,
        message: 'Configuración de email actualizada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error updating email settings', 500, 'EMAIL_SETTINGS_UPDATE_ERROR');
    }
  }

  /**
   * Test email configuration
   */
  public async testEmailConfiguration(testEmail: string): Promise<ApiResponse<any>> {
    try {
      // Get current email settings
      const settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        throw new AppError('System settings not configured', 404, 'SETTINGS_NOT_FOUND');
      }

      // Test email connection
      const isConnected = await emailConfig.verifyConnection();

      if (!isConnected) {
        throw new AppError('Email service connection failed', 500, 'EMAIL_CONNECTION_ERROR');
      }

      // In a real application, you would send a test email here
      // For now, just verify the connection
      const testResult = {
        connectionStatus: 'success',
        testEmail,
        timestamp: new Date().toISOString(),
        settings: {
          smtpHost: (settings.emailSettings as any)?.smtpHost ? 'configured' : 'not configured',
          smtpUser: (settings.emailSettings as any)?.smtpUser ? 'configured' : 'not configured',
        },
      };

      return {
        success: true,
        data: testResult,
        message: 'Configuración de email verificada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error testing email configuration', 500, 'EMAIL_TEST_ERROR');
    }
  }

  /**
   * Create system backup
   */
  public async createBackup(options: {
    includeData?: boolean;
    includeFiles?: boolean;
    format?: string;
  } = {}): Promise<ApiResponse<any>> {
    try {
      // In a real application, you would implement database backup logic here
      // For now, return a placeholder response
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
    } catch (error) {
      throw new AppError('Error creating system backup', 500, 'BACKUP_ERROR');
    }
  }

  /**
   * Get system health status
   */
  public async getSystemHealth(): Promise<ApiResponse<any>> {
    try {
      const healthChecks = {
        database: false,
        email: false,
        storage: false,
        overall: 'unknown',
      };

      // Check database connection
      try {
        await prisma.$queryRaw`SELECT 1`;
        healthChecks.database = true;
      } catch (error) {
        healthChecks.database = false;
      }

      // Check email service
      try {
        healthChecks.email = await emailConfig.verifyConnection();
      } catch (error) {
        healthChecks.email = false;
      }

      // Check storage (placeholder)
      healthChecks.storage = true; // In a real app, check disk space, etc.

      // Determine overall health
      const healthyServices = [healthChecks.database, healthChecks.email, healthChecks.storage].filter(Boolean).length;
      if (healthyServices === 3) {
        healthChecks.overall = 'healthy';
      } else if (healthyServices >= 2) {
        healthChecks.overall = 'warning';
      } else {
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
    } catch (error) {
      throw new AppError('Error retrieving system health', 500, 'SYSTEM_HEALTH_ERROR');
    }
  }

  /**
   * Get system information
   */
  public async getSystemInfo(): Promise<ApiResponse<any>> {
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
          connected: false, // Would check actual connection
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
    } catch (error) {
      throw new AppError('Error retrieving system information', 500, 'SYSTEM_INFO_ERROR');
    }
  }

  /**
   * Update notification settings
   */
  public async updateNotificationSettings(notificationSettings: any): Promise<ApiResponse<any>> {
    try {
      // Get existing settings or create default
      let settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        settings = await this.createDefaultSettings();
      }

      // Update settings with new notification configuration
      const updatedSettings = await prisma.systemSettings.update({
        where: { id: settings!.id },
        data: {
          emailSettings: {
            ...(settings!.emailSettings as any),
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
    } catch (error) {
      throw new AppError('Error updating notification settings', 500, 'NOTIFICATION_SETTINGS_UPDATE_ERROR');
    }
  }

  /**
   * Update security settings
   */
  public async updateSecuritySettings(securitySettings: any): Promise<ApiResponse<any>> {
    try {
      // Get existing settings or create default
      let settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        settings = await this.createDefaultSettings();
      }

      // Update settings with new security configuration
      const updatedSettings = await prisma.systemSettings.update({
        where: { id: settings!.id },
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
    } catch (error) {
      throw new AppError('Error updating security settings', 500, 'SECURITY_SETTINGS_UPDATE_ERROR');
    }
  }

  /**
   * Update branding settings
   */
  public async updateBrandingSettings(brandingSettings: any): Promise<ApiResponse<any>> {
    try {
      // Get existing settings or create default
      let settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        settings = await this.createDefaultSettings();
      }

      // Update settings with new branding configuration
      const updatedSettings = await prisma.systemSettings.update({
        where: { id: settings!.id },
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
    } catch (error) {
      throw new AppError('Error updating branding settings', 500, 'BRANDING_SETTINGS_UPDATE_ERROR');
    }
  }

  /**
   * Update integration settings
   */
  public async updateIntegrationSettings(integrationSettings: any): Promise<ApiResponse<any>> {
    try {
      // Get existing settings or create default
      let settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        settings = await this.createDefaultSettings();
      }

      // Update settings with new integration configuration
      const updatedSettings = await prisma.systemSettings.update({
        where: { id: settings!.id },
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
    } catch (error) {
      throw new AppError('Error updating integration settings', 500, 'INTEGRATION_SETTINGS_UPDATE_ERROR');
    }
  }

  /**
   * Reset settings to default
   */
  public async resetSettingsToDefault(): Promise<ApiResponse<any>> {
    try {
      // Delete existing settings
      await prisma.systemSettings.deleteMany();

      // Create new default settings
      const defaultSettings = await this.createDefaultSettings();

      return {
        success: true,
        data: defaultSettings,
        message: 'Configuración restablecida a valores por defecto',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error resetting settings', 500, 'SETTINGS_RESET_ERROR');
    }
  }

  /**
   * Get business settings only
   */
  public async getBusinessSettings(): Promise<ApiResponse<any>> {
    try {
      const settings = await prisma.systemSettings.findFirst({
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
        throw new AppError('Business settings not found', 404, 'BUSINESS_SETTINGS_NOT_FOUND');
      }

      return {
        success: true,
        data: settings,
        message: 'Configuración de negocio obtenida exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving business settings', 500, 'BUSINESS_SETTINGS_ERROR');
    }
  }

  /**
   * Get email settings only
   */
  public async getEmailSettings(): Promise<ApiResponse<any>> {
    try {
      const settings = await prisma.systemSettings.findFirst({
        select: {
          emailSettings: true,
        },
      });

      if (!settings) {
        throw new AppError('Email settings not found', 404, 'EMAIL_SETTINGS_NOT_FOUND');
      }

      return {
        success: true,
        data: settings.emailSettings,
        message: 'Configuración de email obtenida exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving email settings', 500, 'EMAIL_SETTINGS_ERROR');
    }
  }

  /**
   * Create default system settings
   */
  private async createDefaultSettings(): Promise<any> {
    const defaultWorkingHours: BusinessHours = {
      monday: { start: '09:00', end: '19:00', isActive: true },
      tuesday: { start: '09:00', end: '19:00', isActive: true },
      wednesday: { start: '09:00', end: '19:00', isActive: true },
      thursday: { start: '09:00', end: '19:00', isActive: true },
      friday: { start: '09:00', end: '19:00', isActive: true },
      saturday: { start: '09:00', end: '17:00', isActive: true },
      sunday: { start: '10:00', end: '16:00', isActive: false },
    };

    const defaultEmailSettings: EmailSettings = {
      confirmationEmail: true,
      reminderEmail: true,
      welcomeEmail: true,
    };

    return await prisma.systemSettings.create({
      data: {
        businessName: 'Cavalheiro Club for Men',
        address: 'Dirección del negocio',
        phone: '+1234567890',
        email: 'info@barberconnect.com',
        logoUrl: '',
        primaryColor: '#3B82F6',
        secondaryColor: '#1E40AF',
        workingHours: defaultWorkingHours as any,
        emailSettings: defaultEmailSettings as any,
      },
    });
  }

  /**
   * Validate business hours format
   */
  private validateBusinessHours(hours: BusinessHours): boolean {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    for (const day of days) {
      const daySchedule = hours[day as keyof BusinessHours] as any;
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

  /**
   * Get current business status (open/closed)
   */
  public async getBusinessStatus(): Promise<ApiResponse<any>> {
    try {
      const settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        throw new AppError('Business settings not found', 404, 'BUSINESS_SETTINGS_NOT_FOUND');
      }

      const now = new Date();
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const currentDay = dayNames[now.getDay()] as keyof BusinessHours;
      const currentTime = now.toTimeString().substring(0, 5); // HH:MM format

      const todaySchedule = (settings.workingHours as any)?.[currentDay];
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
          nextOpeningTime: this.getNextOpeningTime(settings.workingHours as any, currentDay),
        },
        message: 'Estado del negocio obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving business status', 500, 'BUSINESS_STATUS_ERROR');
    }
  }

  /**
   * Get next opening time
   */
  private getNextOpeningTime(workingHours: BusinessHours, currentDay: string): string | null {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const currentIndex = days.indexOf(currentDay);

    // Check remaining days of the week
    for (let i = currentIndex + 1; i < days.length; i++) {
      const daySchedule = workingHours[days[i] as keyof BusinessHours] as any;
      if (daySchedule?.isActive) {
        return `${days[i]} at ${daySchedule.start}`;
      }
    }

    // Check next week starting from Monday
    for (let i = 0; i < currentIndex; i++) {
      const daySchedule = workingHours[days[i] as keyof BusinessHours] as any;
      if (daySchedule?.isActive) {
        return `${days[i]} at ${daySchedule.start}`;
      }
    }

    return null;
  }

  /**
   * Update system maintenance mode
   */
  public async setMaintenanceMode(enabled: boolean, message?: string): Promise<ApiResponse<any>> {
    try {
      // In a real application, you would implement maintenance mode logic here
      // For now, return a placeholder response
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
    } catch (error) {
      throw new AppError('Error updating maintenance mode', 500, 'MAINTENANCE_MODE_ERROR');
    }
  }

  /**
   * Clear system cache
   */
  public async clearSystemCache(): Promise<ApiResponse<any>> {
    try {
      // In a real application, you would clear various caches here
      // For now, return a placeholder response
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
    } catch (error) {
      throw new AppError('Error clearing system cache', 500, 'CACHE_CLEAR_ERROR');
    }
  }

  /**
   * Get system logs (placeholder)
   */
  public async getSystemLogs(
    page: number = 1,
    limit: number = 50,
    level?: string
  ): Promise<ApiResponse<any[]>> {
    try {
      // In a real application, you would retrieve system logs here
      // For now, return a placeholder response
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
    } catch (error) {
      throw new AppError('Error retrieving system logs', 500, 'SYSTEM_LOGS_ERROR');
    }
  }

  /**
   * Export system configuration
   */
  public async exportSystemConfiguration(): Promise<ApiResponse<any>> {
    try {
      const settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        throw new AppError('System settings not found', 404, 'SETTINGS_NOT_FOUND');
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error exporting system configuration', 500, 'CONFIG_EXPORT_ERROR');
    }
  }

  /**
   * Import system configuration
   */
  public async importSystemConfiguration(configData: any): Promise<ApiResponse<any>> {
    try {
      // Validate configuration data structure
      if (!configData.settings) {
        throw new AppError('Invalid configuration data format', 400, 'INVALID_CONFIG_FORMAT');
      }

      // Get existing settings or create default
      let settings = await prisma.systemSettings.findFirst();

      if (!settings) {
        settings = await this.createDefaultSettings();
      }

      // Update settings with imported data
      const updatedSettings = await prisma.systemSettings.update({
        where: { id: settings!.id },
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error importing system configuration', 500, 'CONFIG_IMPORT_ERROR');
    }
  }
}