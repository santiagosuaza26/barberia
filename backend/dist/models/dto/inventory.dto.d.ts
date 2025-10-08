export declare enum MovementType {
    ENTRADA = "ENTRADA",
    SALIDA = "SALIDA",
    AJUSTE = "AJUSTE"
}
export declare class CreateProductDto {
    name: string;
    description?: string;
    category: string;
    sku: string;
    stock?: number;
    minStock?: number;
    price?: number;
    supplier?: string;
    barcode?: string;
    imageUrl?: string;
    isActive?: boolean;
}
export declare class UpdateProductDto {
    name?: string;
    description?: string;
    category?: string;
    sku?: string;
    stock?: number;
    minStock?: number;
    price?: number;
    supplier?: string;
    barcode?: string;
    imageUrl?: string;
    isActive?: boolean;
}
export declare class ProductParamsDto {
    id: string;
}
export declare class ProductQueryDto {
    category?: string;
    isActive?: boolean;
    lowStock?: boolean;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
}
export declare class StockMovementDto {
    type: MovementType;
    quantity?: number;
    reason: string;
    appointmentId?: string;
}
export declare class StockInDto {
    quantity: number;
    reason: string;
}
export declare class StockOutDto {
    quantity: number;
    reason: string;
    appointmentId?: string;
}
export declare class InventoryFiltersDto {
    category?: string;
    isActive?: boolean;
    lowStock?: boolean;
    search?: string;
}
export declare class BulkStockUpdateDto {
    productIds: string[];
    type: MovementType;
    quantity: number;
    reason: string;
}
export declare class ProductStatsDto {
    category?: string;
    activeOnly?: boolean;
}
//# sourceMappingURL=inventory.dto.d.ts.map