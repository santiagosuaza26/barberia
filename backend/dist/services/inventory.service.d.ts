import { MovementType } from '@/models/dto/inventory.dto';
import { ApiResponse } from '@/types/global.types';
export interface ProductFilters {
    category?: string;
    isActive?: boolean;
    lowStock?: boolean;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
}
export interface CreateProductData {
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
export interface UpdateProductData {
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
export declare class InventoryService {
    getAllProducts(page?: number, limit?: number, filters?: ProductFilters): Promise<ApiResponse<any[]>>;
    getProductById(id: string): Promise<ApiResponse<any>>;
    createProduct(productData: CreateProductData): Promise<ApiResponse<any>>;
    updateProduct(id: string, updateData: UpdateProductData): Promise<ApiResponse<any>>;
    deleteProduct(id: string): Promise<ApiResponse<void>>;
    stockIn(productId: string, quantity: number, reason: string, userId: string): Promise<ApiResponse<any>>;
    stockOut(productId: string, quantity: number, reason: string, userId: string, appointmentId?: string): Promise<ApiResponse<any>>;
    getLowStockProducts(): Promise<ApiResponse<any[]>>;
    getInventoryMovements(productId?: string, type?: MovementType, dateFrom?: string, dateTo?: string, page?: number, limit?: number): Promise<ApiResponse<any[]>>;
    getProductCategories(): Promise<ApiResponse<any[]>>;
    getInventoryStats(): Promise<ApiResponse<any>>;
    adjustStock(productId: string, newStock: number, reason: string, userId: string): Promise<ApiResponse<any>>;
    getProductsByCategory(category: string): Promise<ApiResponse<any[]>>;
    searchProducts(query: string): Promise<ApiResponse<any[]>>;
    getProductMovements(productId: string, page?: number, limit?: number): Promise<ApiResponse<any[]>>;
    bulkUpdateProducts(productIds: string[], updateData: Partial<UpdateProductData>): Promise<ApiResponse<any[]>>;
    toggleProductStatus(id: string): Promise<ApiResponse<any>>;
}
//# sourceMappingURL=inventory.service.d.ts.map