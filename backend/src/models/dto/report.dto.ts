/**
 * Report Data Transfer Objects
 * DTOs for reporting and analytics operations
 */

import { IsString, IsOptional, IsEnum, IsUUID, IsDateString, IsBoolean } from 'class-validator';

export enum ReportType {
  DASHBOARD = 'dashboard',
  APPOINTMENTS = 'appointments',
  REVENUE = 'revenue',
  BARBERS = 'barbers',
  INVENTORY = 'inventory',
  CLIENTS = 'clients',
  PAYMENTS = 'payments',
  SERVICES = 'services',
}

export enum ReportFormat {
  JSON = 'json',
  PDF = 'pdf',
  EXCEL = 'excel',
  CSV = 'csv',
}

export enum GroupByPeriod {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year',
}

export class DashboardReportDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;
}

export class AppointmentsReportDto {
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
  @IsString({ message: 'El estado debe ser texto' })
  status?: string;

  @IsOptional()
  @IsEnum(GroupByPeriod, { message: 'El período debe ser válido' })
  groupBy?: GroupByPeriod;
}

export class RevenueReportDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsEnum(GroupByPeriod, { message: 'El período debe ser válido' })
  groupBy?: GroupByPeriod;

  @IsOptional()
  @IsBoolean({ message: 'Incluir detalles debe ser verdadero o falso' })
  includeDetails?: boolean;
}

export class BarbersReportDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsBoolean({ message: 'Incluir métricas individuales debe ser verdadero o falso' })
  includeMetrics?: boolean;
}

export class InventoryReportDto {
  @IsOptional()
  @IsString({ message: 'La categoría debe ser texto' })
  category?: string;

  @IsOptional()
  @IsBoolean({ message: 'Incluir productos con stock bajo debe ser verdadero o falso' })
  lowStock?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Incluir productos activos debe ser verdadero o falso' })
  activeOnly?: boolean;
}

export class ClientsReportDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsBoolean({ message: 'Incluir solo clientes activos debe ser verdadero o falso' })
  activeOnly?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Incluir estadísticas debe ser verdadero o falso' })
  includeStats?: boolean;
}

export class GenerateReportDto {
  @IsEnum(ReportType, { message: 'El tipo de reporte debe ser válido' })
  type!: ReportType;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsEnum(ReportFormat, { message: 'El formato debe ser válido' })
  format?: ReportFormat;

  @IsOptional()
  @IsEnum(GroupByPeriod, { message: 'El período debe ser válido' })
  groupBy?: GroupByPeriod;

  @IsOptional()
  @IsBoolean({ message: 'Incluir detalles debe ser verdadero o falso' })
  includeDetails?: boolean;

  @IsOptional()
  @IsString({ message: 'Los filtros adicionales deben ser texto' })
  filters?: string; // JSON string with additional filters
}

export class ReportParamsDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsEnum(ReportFormat, { message: 'El formato debe ser válido' })
  format?: ReportFormat;
}

export class AnalyticsFiltersDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsEnum(GroupByPeriod, { message: 'El período debe ser válido' })
  groupBy?: GroupByPeriod;

  @IsOptional()
  @IsBoolean({ message: 'Incluir comparación con período anterior debe ser verdadero o falso' })
  includeComparison?: boolean;
}

export class BusinessMetricsDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha desde debe ser válida' })
  dateFrom?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha hasta debe ser válida' })
  dateTo?: string;

  @IsOptional()
  @IsBoolean({ message: 'Incluir métricas detalladas debe ser verdadero o falso' })
  includeDetails?: boolean;
}

export class PerformanceReportDto {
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
  @IsBoolean({ message: 'Incluir métricas de rendimiento debe ser verdadero o falso' })
  includeMetrics?: boolean;
}