/**
 * Inventory Data Transfer Objects
 * DTOs for inventory management operations
 */

import { IsString, IsOptional, IsEnum, IsUUID, Min, IsBoolean } from 'class-validator';

export enum MovementType {
  ENTRADA = 'ENTRADA',
  SALIDA = 'SALIDA',
  AJUSTE = 'AJUSTE',
}

export class CreateProductDto {
  @IsString({ message: 'El nombre del producto es requerido' })
  @Min(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  name!: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  description?: string;

  @IsString({ message: 'La categoría es requerida' })
  category!: string;

  @IsString({ message: 'El SKU es requerido' })
  sku!: string;

  @IsOptional()
  @Min(0, { message: 'El stock debe ser mayor o igual a 0' })
  stock?: number;

  @IsOptional()
  @Min(0, { message: 'El stock mínimo debe ser mayor o igual a 0' })
  minStock?: number;

  @IsOptional()
  @Min(0, { message: 'El precio debe ser mayor o igual a 0' })
  price?: number;

  @IsOptional()
  @IsString({ message: 'El proveedor debe ser texto' })
  supplier?: string;

  @IsOptional()
  @IsString({ message: 'El código de barras debe ser texto' })
  barcode?: string;

  @IsOptional()
  @IsString({ message: 'La URL de la imagen debe ser texto' })
  imageUrl?: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado activo debe ser verdadero o falso' })
  isActive?: boolean;
}

export class UpdateProductDto {
  @IsOptional()
  @IsString({ message: 'El nombre del producto debe ser texto' })
  @Min(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  description?: string;

  @IsOptional()
  @IsString({ message: 'La categoría debe ser texto' })
  category?: string;

  @IsOptional()
  @IsString({ message: 'El SKU debe ser texto' })
  sku?: string;

  @IsOptional()
  @Min(0, { message: 'El stock debe ser mayor o igual a 0' })
  stock?: number;

  @IsOptional()
  @Min(0, { message: 'El stock mínimo debe ser mayor o igual a 0' })
  minStock?: number;

  @IsOptional()
  @Min(0, { message: 'El precio debe ser mayor o igual a 0' })
  price?: number;

  @IsOptional()
  @IsString({ message: 'El proveedor debe ser texto' })
  supplier?: string;

  @IsOptional()
  @IsString({ message: 'El código de barras debe ser texto' })
  barcode?: string;

  @IsOptional()
  @IsString({ message: 'La URL de la imagen debe ser texto' })
  imageUrl?: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado activo debe ser verdadero o falso' })
  isActive?: boolean;
}

export class ProductParamsDto {
  @IsUUID('4', { message: 'El ID del producto debe ser un UUID válido' })
  id!: string;
}

export class ProductQueryDto {
  @IsOptional()
  @IsString({ message: 'La categoría debe ser texto' })
  category?: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado activo debe ser verdadero o falso' })
  isActive?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Incluir productos con stock bajo' })
  lowStock?: boolean;

  @IsOptional()
  @Min(0, { message: 'El precio mínimo debe ser mayor o igual a 0' })
  minPrice?: number;

  @IsOptional()
  @Min(0, { message: 'El precio máximo debe ser mayor o igual a 0' })
  maxPrice?: number;

  @IsOptional()
  @IsString({ message: 'El término de búsqueda debe ser texto' })
  search?: string;
}

export class StockMovementDto {
  @IsEnum(MovementType, { message: 'El tipo de movimiento debe ser válido' })
  type!: MovementType;

  @IsOptional()
  @Min(1, { message: 'La cantidad debe ser mayor a 0' })
  quantity?: number;

  @IsString({ message: 'La razón del movimiento es requerida' })
  @Min(5, { message: 'La razón debe tener al menos 5 caracteres' })
  reason!: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID de la cita debe ser un UUID válido' })
  appointmentId?: string;
}

export class StockInDto {
  @Min(1, { message: 'La cantidad debe ser mayor a 0' })
  quantity!: number;

  @IsString({ message: 'La razón de entrada es requerida' })
  @Min(5, { message: 'La razón debe tener al menos 5 caracteres' })
  reason!: string;
}

export class StockOutDto {
  @Min(1, { message: 'La cantidad debe ser mayor a 0' })
  quantity!: number;

  @IsString({ message: 'La razón de salida es requerida' })
  @Min(5, { message: 'La razón debe tener al menos 5 caracteres' })
  reason!: string;

  @IsOptional()
  @IsUUID('4', { message: 'El ID de la cita debe ser un UUID válido' })
  appointmentId?: string;
}

export class InventoryFiltersDto {
  @IsOptional()
  @IsString({ message: 'La categoría debe ser texto' })
  category?: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado activo debe ser verdadero o falso' })
  isActive?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Incluir productos con stock bajo' })
  lowStock?: boolean;

  @IsOptional()
  @IsString({ message: 'El término de búsqueda debe ser texto' })
  search?: string;
}

export class BulkStockUpdateDto {
  productIds!: string[];

  @IsEnum(MovementType, { message: 'El tipo de movimiento debe ser válido' })
  type!: MovementType;

  @Min(1, { message: 'La cantidad debe ser mayor a 0' })
  quantity!: number;

  @IsString({ message: 'La razón es requerida' })
  @Min(5, { message: 'La razón debe tener al menos 5 caracteres' })
  reason!: string;
}

export class ProductStatsDto {
  @IsOptional()
  @IsString({ message: 'La categoría debe ser texto' })
  category?: string;

  @IsOptional()
  @IsBoolean({ message: 'Incluir solo productos activos' })
  activeOnly?: boolean;
}