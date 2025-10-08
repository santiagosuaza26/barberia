/**
 * Payment Data Transfer Objects
 * DTOs for payment and billing operations
 */

import { IsString, IsOptional, IsEnum, IsUUID, Min, IsDateString } from 'class-validator';

export enum PaymentMethod {
  EFECTIVO = 'efectivo',
  TARJETA = 'tarjeta',
  TRANSFERENCIA = 'transferencia',
  QR = 'qr',
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export class CreatePaymentDto {
  @IsUUID('4', { message: 'El ID de la cita debe ser un UUID válido' })
  appointmentId!: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId?: string;

  @Min(0, { message: 'El monto debe ser mayor o igual a 0' })
  amount!: number;

  @IsEnum(PaymentMethod, { message: 'El método de pago debe ser válido' })
  method!: PaymentMethod;

  @IsOptional()
  @IsString({ message: 'El ID de transacción debe ser texto' })
  transactionId?: string;

  @IsOptional()
  @IsString({ message: 'El número de factura debe ser texto' })
  invoiceNumber?: string;

  @IsOptional()
  @IsString({ message: 'Las notas deben ser texto' })
  notes?: string;
}

export class UpdatePaymentDto {
  @IsOptional()
  @IsEnum(PaymentStatus, { message: 'El estado debe ser válido' })
  status?: PaymentStatus;

  @IsOptional()
  @IsString({ message: 'El ID de transacción debe ser texto' })
  transactionId?: string;

  @IsOptional()
  @IsString({ message: 'Las notas deben ser texto' })
  notes?: string;
}

export class PaymentParamsDto {
  @IsUUID('4', { message: 'El ID del pago debe ser un UUID válido' })
  id!: string;
}

export class PaymentQueryDto {
  @IsOptional()
  @IsEnum(PaymentStatus, { message: 'El estado debe ser válido' })
  status?: PaymentStatus;

  @IsOptional()
  @IsEnum(PaymentMethod, { message: 'El método de pago debe ser válido' })
  method?: PaymentMethod;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId?: string;

  @IsOptional()
  @Min(0, { message: 'El monto mínimo debe ser mayor o igual a 0' })
  minAmount?: number;

  @IsOptional()
  @Min(0, { message: 'El monto máximo debe ser mayor o igual a 0' })
  maxAmount?: number;
}

export class CreateInvoiceDto {
  @IsUUID('4', { message: 'El ID de la cita debe ser un UUID válido' })
  appointmentId!: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId?: string;

  @IsOptional()
  @IsString({ message: 'El número de factura debe ser texto' })
  invoiceNumber?: string;

  @IsOptional()
  @IsString({ message: 'Las notas deben ser texto' })
  notes?: string;
}

export class InvoiceParamsDto {
  @IsUUID('4', { message: 'El ID de la factura debe ser un UUID válido' })
  id!: string;
}

export class InvoiceQueryDto {
  @IsOptional()
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsString({ message: 'El número de factura debe ser texto' })
  invoiceNumber?: string;
}

export class RefundPaymentDto {
  @IsString({ message: 'La razón del reembolso es requerida' })
  @Min(5, { message: 'La razón debe tener al menos 5 caracteres' })
  reason!: string;

  @IsOptional()
  @IsString({ message: 'Las notas del reembolso deben ser texto' })
  notes?: string;
}

export class PaymentFiltersDto {
  @IsOptional()
  @IsEnum(PaymentStatus, { message: 'El estado debe ser válido' })
  status?: PaymentStatus;

  @IsOptional()
  @IsEnum(PaymentMethod, { message: 'El método de pago debe ser válido' })
  method?: PaymentMethod;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId?: string;

  @IsOptional()
  @Min(0, { message: 'El monto mínimo debe ser mayor o igual a 0' })
  minAmount?: number;

  @IsOptional()
  @Min(0, { message: 'El monto máximo debe ser mayor o igual a 0' })
  maxAmount?: number;
}

export class InvoiceFiltersDto {
  @IsOptional()
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsString({ message: 'El número de factura debe ser texto' })
  invoiceNumber?: string;
}

export class PaymentStatsDto {
  @IsOptional()
  @IsEnum(PaymentMethod, { message: 'El método de pago debe ser válido' })
  method?: PaymentMethod;

  @IsOptional()
  @IsEnum(PaymentStatus, { message: 'El estado debe ser válido' })
  status?: PaymentStatus;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;
}