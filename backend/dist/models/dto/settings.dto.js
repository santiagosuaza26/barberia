"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemInfoDto = exports.IntegrationDto = exports.BrandingDto = exports.SecuritySettingsDto = exports.NotificationSettingsDto = exports.MaintenanceDto = exports.SystemHealthDto = exports.RestoreDto = exports.BackupDto = exports.TestEmailDto = exports.UpdateEmailSettingsDto = exports.UpdateWorkingHoursDto = exports.UpdateBusinessSettingsDto = void 0;
const class_validator_1 = require("class-validator");
class UpdateBusinessSettingsDto {
    businessName;
    address;
    phone;
    email;
    logoUrl;
    primaryColor;
    secondaryColor;
}
exports.UpdateBusinessSettingsDto = UpdateBusinessSettingsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El nombre del negocio debe ser texto' }),
    __metadata("design:type", String)
], UpdateBusinessSettingsDto.prototype, "businessName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La dirección debe ser texto' }),
    __metadata("design:type", String)
], UpdateBusinessSettingsDto.prototype, "address", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El teléfono debe ser texto' }),
    __metadata("design:type", String)
], UpdateBusinessSettingsDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)({}, { message: 'El email debe ser válido' }),
    __metadata("design:type", String)
], UpdateBusinessSettingsDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'La URL del logo debe ser válida' }),
    __metadata("design:type", String)
], UpdateBusinessSettingsDto.prototype, "logoUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El color primario debe ser texto' }),
    __metadata("design:type", String)
], UpdateBusinessSettingsDto.prototype, "primaryColor", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El color secundario debe ser texto' }),
    __metadata("design:type", String)
], UpdateBusinessSettingsDto.prototype, "secondaryColor", void 0);
class UpdateWorkingHoursDto {
    workingHours;
}
exports.UpdateWorkingHoursDto = UpdateWorkingHoursDto;
__decorate([
    (0, class_validator_1.IsObject)({ message: 'Los horarios deben ser un objeto' }),
    __metadata("design:type", Object)
], UpdateWorkingHoursDto.prototype, "workingHours", void 0);
class UpdateEmailSettingsDto {
    confirmationEmail;
    reminderEmail;
    welcomeEmail;
    smtpHost;
    smtpPort;
    smtpUser;
    smtpPass;
}
exports.UpdateEmailSettingsDto = UpdateEmailSettingsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'La configuración de email de confirmación debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], UpdateEmailSettingsDto.prototype, "confirmationEmail", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'La configuración de email de recordatorio debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], UpdateEmailSettingsDto.prototype, "reminderEmail", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'La configuración de email de bienvenida debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], UpdateEmailSettingsDto.prototype, "welcomeEmail", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El host SMTP debe ser texto' }),
    __metadata("design:type", String)
], UpdateEmailSettingsDto.prototype, "smtpHost", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El puerto SMTP debe ser texto' }),
    __metadata("design:type", String)
], UpdateEmailSettingsDto.prototype, "smtpPort", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El usuario SMTP debe ser texto' }),
    __metadata("design:type", String)
], UpdateEmailSettingsDto.prototype, "smtpUser", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La contraseña SMTP debe ser texto' }),
    __metadata("design:type", String)
], UpdateEmailSettingsDto.prototype, "smtpPass", void 0);
class TestEmailDto {
    testEmail;
    emailType;
}
exports.TestEmailDto = TestEmailDto;
__decorate([
    (0, class_validator_1.IsEmail)({}, { message: 'El email de prueba debe ser válido' }),
    __metadata("design:type", String)
], TestEmailDto.prototype, "testEmail", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El tipo de email de prueba debe ser texto' }),
    __metadata("design:type", String)
], TestEmailDto.prototype, "emailType", void 0);
class BackupDto {
    includeData;
    includeFiles;
    format;
}
exports.BackupDto = BackupDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir datos debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], BackupDto.prototype, "includeData", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir archivos debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], BackupDto.prototype, "includeFiles", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El formato del backup debe ser texto' }),
    __metadata("design:type", String)
], BackupDto.prototype, "format", void 0);
class RestoreDto {
    backupLocation;
    confirmRestore;
}
exports.RestoreDto = RestoreDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'La ubicación del backup es requerida' }),
    __metadata("design:type", String)
], RestoreDto.prototype, "backupLocation", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Confirmar restauración debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], RestoreDto.prototype, "confirmRestore", void 0);
class SystemHealthDto {
    checkDatabase;
    checkEmail;
    checkStorage;
}
exports.SystemHealthDto = SystemHealthDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Verificar base de datos debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], SystemHealthDto.prototype, "checkDatabase", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Verificar email debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], SystemHealthDto.prototype, "checkEmail", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Verificar almacenamiento debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], SystemHealthDto.prototype, "checkStorage", void 0);
class MaintenanceDto {
    optimizeDatabase;
    cleanTempFiles;
    rebuildIndexes;
    maintenanceMode;
}
exports.MaintenanceDto = MaintenanceDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Optimizar base de datos debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], MaintenanceDto.prototype, "optimizeDatabase", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Limpiar archivos temporales debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], MaintenanceDto.prototype, "cleanTempFiles", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Regenerar índices debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], MaintenanceDto.prototype, "rebuildIndexes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El modo de mantenimiento debe ser texto' }),
    __metadata("design:type", String)
], MaintenanceDto.prototype, "maintenanceMode", void 0);
class NotificationSettingsDto {
    pushNotifications;
    smsNotifications;
    emailNotifications;
    preferences;
}
exports.NotificationSettingsDto = NotificationSettingsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Notificaciones push deben ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], NotificationSettingsDto.prototype, "pushNotifications", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Notificaciones por SMS deben ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], NotificationSettingsDto.prototype, "smsNotifications", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Notificaciones por email deben ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], NotificationSettingsDto.prototype, "emailNotifications", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las preferencias de notificación deben ser texto' }),
    __metadata("design:type", String)
], NotificationSettingsDto.prototype, "preferences", void 0);
class SecuritySettingsDto {
    twoFactorAuth;
    autoLockout;
    passwordPolicy;
    auditLogging;
}
exports.SecuritySettingsDto = SecuritySettingsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Autenticación de dos factores debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], SecuritySettingsDto.prototype, "twoFactorAuth", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Bloqueo automático debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], SecuritySettingsDto.prototype, "autoLockout", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La política de contraseñas debe ser texto' }),
    __metadata("design:type", String)
], SecuritySettingsDto.prototype, "passwordPolicy", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Registro de auditoría debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], SecuritySettingsDto.prototype, "auditLogging", void 0);
class BrandingDto {
    brandName;
    slogan;
    websiteUrl;
    brandColors;
    fonts;
}
exports.BrandingDto = BrandingDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El nombre de la marca debe ser texto' }),
    __metadata("design:type", String)
], BrandingDto.prototype, "brandName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El eslogan debe ser texto' }),
    __metadata("design:type", String)
], BrandingDto.prototype, "slogan", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'La URL del sitio web debe ser válida' }),
    __metadata("design:type", String)
], BrandingDto.prototype, "websiteUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Los colores de la marca deben ser texto' }),
    __metadata("design:type", String)
], BrandingDto.prototype, "brandColors", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las fuentes deben ser texto' }),
    __metadata("design:type", String)
], BrandingDto.prototype, "fonts", void 0);
class IntegrationDto {
    paymentProvider;
    paymentConfig;
    emailProvider;
    emailConfig;
    calendarIntegration;
}
exports.IntegrationDto = IntegrationDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El proveedor de pagos debe ser texto' }),
    __metadata("design:type", String)
], IntegrationDto.prototype, "paymentProvider", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La configuración de pagos debe ser texto' }),
    __metadata("design:type", String)
], IntegrationDto.prototype, "paymentConfig", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El proveedor de email debe ser texto' }),
    __metadata("design:type", String)
], IntegrationDto.prototype, "emailProvider", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La configuración de email debe ser texto' }),
    __metadata("design:type", String)
], IntegrationDto.prototype, "emailConfig", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Integración con calendario debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], IntegrationDto.prototype, "calendarIntegration", void 0);
class SystemInfoDto {
    includeSystemInfo;
    includeConfig;
    includeStats;
}
exports.SystemInfoDto = SystemInfoDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir información del sistema debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], SystemInfoDto.prototype, "includeSystemInfo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir configuración debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], SystemInfoDto.prototype, "includeConfig", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir estadísticas debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], SystemInfoDto.prototype, "includeStats", void 0);
//# sourceMappingURL=settings.dto.js.map