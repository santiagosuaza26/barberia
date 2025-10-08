/**
 * Settings Data Transfer Objects
 * DTOs for system configuration operations
 */

import { IsString, IsOptional, IsBoolean, IsEmail, IsUrl, IsObject } from 'class-validator';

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

export class UpdateBusinessSettingsDto {
  @IsOptional()
  @IsString({ message: 'El nombre del negocio debe ser texto' })
  businessName?: string;

  @IsOptional()
  @IsString({ message: 'La dirección debe ser texto' })
  address?: string;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser texto' })
  phone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'El email debe ser válido' })
  email?: string;

  @IsOptional()
  @IsUrl({}, { message: 'La URL del logo debe ser válida' })
  logoUrl?: string;

  @IsOptional()
  @IsString({ message: 'El color primario debe ser texto' })
  primaryColor?: string;

  @IsOptional()
  @IsString({ message: 'El color secundario debe ser texto' })
  secondaryColor?: string;
}

export class UpdateWorkingHoursDto {
  @IsObject({ message: 'Los horarios deben ser un objeto' })
  workingHours!: BusinessHours;
}

export class UpdateEmailSettingsDto {
  @IsOptional()
  @IsBoolean({ message: 'La configuración de email de confirmación debe ser verdadero o falso' })
  confirmationEmail?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'La configuración de email de recordatorio debe ser verdadero o falso' })
  reminderEmail?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'La configuración de email de bienvenida debe ser verdadero o falso' })
  welcomeEmail?: boolean;

  @IsOptional()
  @IsString({ message: 'El host SMTP debe ser texto' })
  smtpHost?: string;

  @IsOptional()
  @IsString({ message: 'El puerto SMTP debe ser texto' })
  smtpPort?: string;

  @IsOptional()
  @IsString({ message: 'El usuario SMTP debe ser texto' })
  smtpUser?: string;

  @IsOptional()
  @IsString({ message: 'La contraseña SMTP debe ser texto' })
  smtpPass?: string;
}

export class TestEmailDto {
  @IsEmail({}, { message: 'El email de prueba debe ser válido' })
  testEmail!: string;

  @IsOptional()
  @IsString({ message: 'El tipo de email de prueba debe ser texto' })
  emailType?: string;
}

export class BackupDto {
  @IsOptional()
  @IsBoolean({ message: 'Incluir datos debe ser verdadero o falso' })
  includeData?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Incluir archivos debe ser verdadero o falso' })
  includeFiles?: boolean;

  @IsOptional()
  @IsString({ message: 'El formato del backup debe ser texto' })
  format?: string;
}

export class RestoreDto {
  @IsString({ message: 'La ubicación del backup es requerida' })
  backupLocation!: string;

  @IsOptional()
  @IsBoolean({ message: 'Confirmar restauración debe ser verdadero o falso' })
  confirmRestore?: boolean;
}

export class SystemHealthDto {
  @IsOptional()
  @IsBoolean({ message: 'Verificar base de datos debe ser verdadero o falso' })
  checkDatabase?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Verificar email debe ser verdadero o falso' })
  checkEmail?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Verificar almacenamiento debe ser verdadero o falso' })
  checkStorage?: boolean;
}

export class MaintenanceDto {
  @IsOptional()
  @IsBoolean({ message: 'Optimizar base de datos debe ser verdadero o falso' })
  optimizeDatabase?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Limpiar archivos temporales debe ser verdadero o falso' })
  cleanTempFiles?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Regenerar índices debe ser verdadero o falso' })
  rebuildIndexes?: boolean;

  @IsOptional()
  @IsString({ message: 'El modo de mantenimiento debe ser texto' })
  maintenanceMode?: string;
}

export class NotificationSettingsDto {
  @IsOptional()
  @IsBoolean({ message: 'Notificaciones push deben ser verdadero o falso' })
  pushNotifications?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Notificaciones por SMS deben ser verdadero o falso' })
  smsNotifications?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Notificaciones por email deben ser verdadero o falso' })
  emailNotifications?: boolean;

  @IsOptional()
  @IsString({ message: 'Las preferencias de notificación deben ser texto' })
  preferences?: string;
}

export class SecuritySettingsDto {
  @IsOptional()
  @IsBoolean({ message: 'Autenticación de dos factores debe ser verdadero o falso' })
  twoFactorAuth?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Bloqueo automático debe ser verdadero o falso' })
  autoLockout?: boolean;

  @IsOptional()
  @IsString({ message: 'La política de contraseñas debe ser texto' })
  passwordPolicy?: string;

  @IsOptional()
  @IsBoolean({ message: 'Registro de auditoría debe ser verdadero o falso' })
  auditLogging?: boolean;
}

export class BrandingDto {
  @IsOptional()
  @IsString({ message: 'El nombre de la marca debe ser texto' })
  brandName?: string;

  @IsOptional()
  @IsString({ message: 'El eslogan debe ser texto' })
  slogan?: string;

  @IsOptional()
  @IsUrl({}, { message: 'La URL del sitio web debe ser válida' })
  websiteUrl?: string;

  @IsOptional()
  @IsString({ message: 'Los colores de la marca deben ser texto' })
  brandColors?: string;

  @IsOptional()
  @IsString({ message: 'Las fuentes deben ser texto' })
  fonts?: string;
}

export class IntegrationDto {
  @IsOptional()
  @IsString({ message: 'El proveedor de pagos debe ser texto' })
  paymentProvider?: string;

  @IsOptional()
  @IsString({ message: 'La configuración de pagos debe ser texto' })
  paymentConfig?: string;

  @IsOptional()
  @IsString({ message: 'El proveedor de email debe ser texto' })
  emailProvider?: string;

  @IsOptional()
  @IsString({ message: 'La configuración de email debe ser texto' })
  emailConfig?: string;

  @IsOptional()
  @IsBoolean({ message: 'Integración con calendario debe ser verdadero o falso' })
  calendarIntegration?: boolean;
}

export class SystemInfoDto {
  @IsOptional()
  @IsBoolean({ message: 'Incluir información del sistema debe ser verdadero o falso' })
  includeSystemInfo?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Incluir configuración debe ser verdadero o falso' })
  includeConfig?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Incluir estadísticas debe ser verdadero o falso' })
  includeStats?: boolean;
}