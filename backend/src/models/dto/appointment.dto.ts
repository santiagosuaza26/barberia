/**
 * Appointment Data Transfer Objects
 * DTOs for appointment management operations
 */

import { IsString, IsOptional, IsEnum, IsUUID, IsDateString, MinLength } from 'class-validator';
import { AppointmentStatus } from '@/models/enums/appointment-status.enum';

export class CreateAppointmentDto {
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId!: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del barbero debe ser un UUID válido' })
  barberId?: string;

  @IsUUID('4', { message: 'El ID del servicio debe ser un UUID válido' })
  serviceId!: string;

  @IsDateString({}, { message: 'La fecha y hora de la cita debe ser válida' })
  dateTime!: string;

  @IsOptional()
  @IsString({ message: 'Las notas deben ser texto' })
  notes?: string;
}

export class UpdateAppointmentDto {
  @IsOptional()
  @IsUUID('4', { message: 'El ID del barbero debe ser un UUID válido' })
  barberId?: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del servicio debe ser un UUID válido' })
  serviceId?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha y hora de la cita debe ser válida' })
  dateTime?: string;

  @IsOptional()
  @IsEnum(AppointmentStatus, { message: 'El estado debe ser válido' })
  status?: AppointmentStatus;

  @IsOptional()
  @IsString({ message: 'Las notas deben ser texto' })
  notes?: string;

  @IsOptional()
  @IsString({ message: 'Las notas internas deben ser texto' })
  internalNotes?: string;

  @IsOptional()
  duration?: number;

  @IsOptional()
  price?: number;

  @IsOptional()
  completedAt?: string;
}

export class AppointmentParamsDto {
  @IsUUID('4', { message: 'El ID de la cita debe ser un UUID válido' })
  id!: string;
}

export class AppointmentQueryDto {
  @IsOptional()
  @IsEnum(AppointmentStatus, { message: 'El estado debe ser válido' })
  status?: AppointmentStatus;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del barbero debe ser un UUID válido' })
  barberId?: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId?: string;
}

export class ConfirmAppointmentDto {
  @IsOptional()
  @IsString({ message: 'Las notas de confirmación deben ser texto' })
  notes?: string;
}

export class CancelAppointmentDto {
  @IsString({ message: 'La razón de cancelación es requerida' })
  @MinLength(5, { message: 'La razón debe tener al menos 5 caracteres' })
  reason!: string;

  @IsOptional()
  @IsString({ message: 'Las notas adicionales deben ser texto' })
  notes?: string;
}

export class RescheduleAppointmentDto {
  @IsDateString({}, { message: 'La nueva fecha y hora debe ser válida' })
  dateTime!: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del nuevo barbero debe ser un UUID válido' })
  barberId?: string;

  @IsOptional()
  @IsString({ message: 'La razón del reagendamiento debe ser texto' })
  reason?: string;
}

export class AppointmentFiltersDto {
  @IsOptional()
  @IsEnum(AppointmentStatus, { message: 'El estado debe ser válido' })
  status?: AppointmentStatus;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del barbero debe ser un UUID válido' })
  barberId?: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId?: string;

  @IsOptional()
  @IsString({ message: 'El término de búsqueda debe ser texto' })
  search?: string;
}

export class BulkAppointmentActionDto {
  appointmentIds!: string[];

  @IsEnum(AppointmentStatus, { message: 'El estado debe ser válido' })
  status!: AppointmentStatus;

  @IsOptional()
  @IsString({ message: 'La razón del cambio debe ser texto' })
  reason?: string;
}

export class AppointmentAvailabilityDto {
  @IsDateString({}, { message: 'La fecha debe ser válida' })
  date!: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del servicio debe ser un UUID válido' })
  serviceId?: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del barbero debe ser un UUID válido' })
  barberId?: string;
}