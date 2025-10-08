/**
 * Authentication Data Transfer Objects
 * DTOs for authentication-related operations
 */

import { IsEmail, IsString, MinLength, IsOptional, IsEnum, IsBoolean } from 'class-validator';
import { UserRole } from '@/models/enums/user-role.enum';

export class LoginDto {
  @IsEmail({}, { message: 'Por favor, ingresa un correo electrónico válido' })
  email!: string;

  @IsString({ message: 'La contraseña es requerida' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  password!: string;

  @IsOptional()
  @IsBoolean({ message: 'El campo recordar sesión debe ser verdadero o falso' })
  rememberMe?: boolean;
}

export class RegisterDto {
  @IsString({ message: 'El nombre es requerido' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  firstName!: string;

  @IsString({ message: 'Los apellidos son requeridos' })
  @MinLength(2, { message: 'Los apellidos deben tener al menos 2 caracteres' })
  lastName!: string;

  @IsEmail({}, { message: 'Por favor, ingresa un correo electrónico válido' })
  email!: string;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser texto' })
  phone?: string;

  @IsOptional()
  @IsString({ message: 'El documento debe ser texto' })
  document?: string;

  @IsString({ message: 'La contraseña es requerida' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  password!: string;

  @IsString({ message: 'La confirmación de contraseña es requerida' })
  confirmPassword!: string;

  @IsOptional()
  @IsBoolean({ message: 'El campo aceptar términos debe ser verdadero o falso' })
  acceptTerms?: boolean;

  @IsOptional()
  @IsEnum(UserRole, { message: 'El rol debe ser válido' })
  role?: UserRole;
}

export class ForgotPasswordDto {
  @IsEmail({}, { message: 'Por favor, ingresa un correo electrónico válido' })
  email!: string;
}

export class ResetPasswordDto {
  @IsString({ message: 'El token es requerido' })
  token!: string;

  @IsString({ message: 'La contraseña es requerida' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  password!: string;

  @IsString({ message: 'La confirmación de contraseña es requerida' })
  confirmPassword!: string;
}

export class ChangePasswordDto {
  @IsString({ message: 'La contraseña actual es requerida' })
  currentPassword!: string;

  @IsString({ message: 'La nueva contraseña es requerida' })
  @MinLength(8, { message: 'La nueva contraseña debe tener al menos 8 caracteres' })
  newPassword!: string;

  @IsString({ message: 'La confirmación de la nueva contraseña es requerida' })
  confirmNewPassword!: string;
}

export class RefreshTokenDto {
  @IsString({ message: 'El refresh token es requerido' })
  refreshToken!: string;
}

export class VerifyTokenDto {
  @IsString({ message: 'El token es requerido' })
  token!: string;
}

export class EmailVerificationDto {
  @IsString({ message: 'El token de verificación es requerido' })
  token!: string;
}

export class ResendVerificationDto {
  @IsEmail({}, { message: 'Por favor, ingresa un correo electrónico válido' })
  email!: string;
}