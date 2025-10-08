/**
 * User Data Transfer Objects
 * DTOs for user management operations
 */

import { IsString, IsEmail, IsOptional, IsEnum, MinLength, IsUUID, IsBoolean } from 'class-validator';
import { UserRole, UserStatus } from '@/models/enums/user-role.enum';

export class CreateUserDto {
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

  @IsEnum(UserRole, { message: 'El rol debe ser válido' })
  role!: UserRole;

  @IsOptional()
  @IsString({ message: 'La URL del avatar debe ser texto' })
  avatarUrl?: string;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString({ message: 'El nombre debe ser texto' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  firstName?: string;

  @IsOptional()
  @IsString({ message: 'Los apellidos deben ser texto' })
  @MinLength(2, { message: 'Los apellidos deben tener al menos 2 caracteres' })
  lastName?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Por favor, ingresa un correo electrónico válido' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser texto' })
  phone?: string;

  @IsOptional()
  @IsString({ message: 'El documento debe ser texto' })
  document?: string;

  @IsOptional()
  @IsEnum(UserStatus, { message: 'El estado debe ser válido' })
  status?: UserStatus;

  @IsOptional()
  @IsString({ message: 'La URL del avatar debe ser texto' })
  avatarUrl?: string;
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString({ message: 'El nombre debe ser texto' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  firstName?: string;

  @IsOptional()
  @IsString({ message: 'Los apellidos deben ser texto' })
  @MinLength(2, { message: 'Los apellidos deben tener al menos 2 caracteres' })
  lastName?: string;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser texto' })
  phone?: string;

  @IsOptional()
  @IsString({ message: 'El documento debe ser texto' })
  document?: string;

  @IsOptional()
  @IsString({ message: 'La URL del avatar debe ser texto' })
  avatarUrl?: string;
}

export class UserQueryDto {
  @IsOptional()
  @IsEnum(UserRole, { message: 'El rol debe ser válido' })
  role?: UserRole;

  @IsOptional()
  @IsEnum(UserStatus, { message: 'El estado debe ser válido' })
  status?: UserStatus;

  @IsOptional()
  @IsString({ message: 'El término de búsqueda debe ser texto' })
  search?: string;

  @IsOptional()
  @IsBoolean({ message: 'El campo debe ser verdadero o falso' })
  includeInactive?: boolean;
}

export class UserParamsDto {
  @IsUUID('4', { message: 'El ID del usuario debe ser un UUID válido' })
  id!: string;
}

export class UserAppointmentsDto {
  @IsUUID('4', { message: 'El ID del usuario debe ser un UUID válido' })
  id!: string;

  @IsOptional()
  @IsEnum(['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'], {
    message: 'El estado debe ser válido'
  })
  status?: string;
}

export class ChangeUserRoleDto {
  @IsEnum(UserRole, { message: 'El rol debe ser válido' })
  role!: UserRole;
}

export class ChangeUserStatusDto {
  @IsEnum(UserStatus, { message: 'El estado debe ser válido' })
  status!: UserStatus;
}