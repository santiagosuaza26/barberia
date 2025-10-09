/**
 * Service Data Transfer Objects
 * DTOs for service management operations
 */

import { IsString, IsOptional, IsEnum, Min, Max, IsBoolean, IsArray, IsUUID } from 'class-validator';
import { ServiceCategory } from '@/models/enums/service-category.enum';

export class CreateServiceDto {
  @IsString({ message: 'El nombre del servicio es requerido' })
  @Min(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  name!: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  description?: string;

  @IsEnum(ServiceCategory, { message: 'La categoría debe ser válida' })
  category!: ServiceCategory;

  @IsOptional()
  @Min(15, { message: 'La duración debe ser al menos 15 minutos' })
  duration?: number;

  @IsOptional()
  @Min(0, { message: 'El precio debe ser mayor o igual a 0' })
  price?: number;

  @IsOptional()
  @IsBoolean({ message: 'El estado activo debe ser verdadero o falso' })
  isActive?: boolean;

  @IsOptional()
  @IsString({ message: 'La URL de la imagen debe ser texto' })
  imageUrl?: string;

  @IsOptional()
  @IsArray({ message: 'Las características deben ser un arreglo' })
  @IsString({ each: true, message: 'Cada característica debe ser texto' })
  features?: string[];
}

export class UpdateServiceDto {
  @IsOptional()
  @IsString({ message: 'El nombre del servicio debe ser texto' })
  @Min(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  description?: string;

  @IsOptional()
  @IsEnum(ServiceCategory, { message: 'La categoría debe ser válida' })
  category?: ServiceCategory;

  @IsOptional()
  @Min(15, { message: 'La duración debe ser al menos 15 minutos' })
  duration?: number;

  @IsOptional()
  @Min(0, { message: 'El precio debe ser mayor o igual a 0' })
  price?: number;

  @IsOptional()
  @IsBoolean({ message: 'El estado activo debe ser verdadero o falso' })
  isActive?: boolean;

  @IsOptional()
  @IsString({ message: 'La URL de la imagen debe ser texto' })
  imageUrl?: string;

  @IsOptional()
  @IsArray({ message: 'Las características deben ser un arreglo' })
  @IsString({ each: true, message: 'Cada característica debe ser texto' })
  features?: string[];
}

export class ServiceParamsDto {
  @IsUUID('4', { message: 'El ID del servicio debe ser un UUID válido' })
  id!: string;
}

export class ServiceQueryDto {
  @IsOptional()
  @IsEnum(ServiceCategory, { message: 'La categoría debe ser válida' })
  category?: ServiceCategory;

  @IsOptional()
  @IsBoolean({ message: 'El estado activo debe ser verdadero o falso' })
  isActive?: boolean;

  @IsOptional()
  @Min(0, { message: 'El precio mínimo debe ser mayor o igual a 0' })
  minPrice?: number;

  @IsOptional()
  @Min(0, { message: 'El precio máximo debe ser mayor o igual a 0' })
  maxPrice?: number;

  @IsOptional()
  @Min(15, { message: 'La duración mínima debe ser al menos 15 minutos' })
  minDuration?: number;

  @IsOptional()
  @Min(15, { message: 'La duración máxima debe ser al menos 15 minutos' })
  maxDuration?: number;
}

export class BulkUpdateServicesDto {
  @IsArray({ message: 'Los IDs deben ser un arreglo' })
  @IsUUID('4', { each: true, message: 'Cada ID debe ser un UUID válido' })
  serviceIds!: string[];

  @IsOptional()
  @IsEnum(ServiceCategory, { message: 'La categoría debe ser válida' })
  category?: ServiceCategory;

  @IsOptional()
  @IsBoolean({ message: 'El estado activo debe ser verdadero o falso' })
  isActive?: boolean;

  @IsOptional()
  @Min(0, { message: 'El precio debe ser mayor o igual a 0' })
  price?: number;
}

export class ServiceStatsDto {
  @IsOptional()
  @IsEnum(ServiceCategory, { message: 'La categoría debe ser válida' })
  category?: ServiceCategory;

  @IsOptional()
  @IsBoolean({ message: 'Incluir solo servicios activos' })
  activeOnly?: boolean;
}