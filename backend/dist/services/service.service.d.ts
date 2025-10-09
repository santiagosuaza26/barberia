import { ServiceCategory } from '@/models/enums/service-category.enum';
import { ApiResponse } from '@/types/global.types';
export interface ServiceFilters {
    category?: ServiceCategory;
    isActive?: boolean;
    minPrice?: number;
    maxPrice?: number;
    minDuration?: number;
    maxDuration?: number;
    search?: string;
}
export interface CreateServiceData {
    name: string;
    description?: string;
    category: ServiceCategory;
    duration?: number;
    price?: number;
    isActive?: boolean;
    imageUrl?: string;
    features?: string[];
}
export interface UpdateServiceData {
    name?: string;
    description?: string;
    category?: ServiceCategory;
    duration?: number;
    price?: number;
    isActive?: boolean;
    imageUrl?: string;
    features?: string[];
}
export declare class ServiceService {
    getAllServices(filters?: ServiceFilters): Promise<ApiResponse<any[]>>;
    getServiceById(id: string): Promise<ApiResponse<any>>;
    createService(serviceData: CreateServiceData): Promise<ApiResponse<any>>;
    updateService(id: string, updateData: UpdateServiceData): Promise<ApiResponse<any>>;
    deleteService(id: string): Promise<ApiResponse<void>>;
    getServiceCategories(): Promise<ApiResponse<any[]>>;
    getServicesByCategory(category: ServiceCategory): Promise<ApiResponse<any[]>>;
    getPopularServices(limit?: number): Promise<ApiResponse<any[]>>;
    bulkUpdateServices(serviceIds: string[], updateData: Partial<UpdateServiceData>): Promise<ApiResponse<any[]>>;
    toggleServiceStatus(id: string): Promise<ApiResponse<any>>;
    getServiceStats(): Promise<ApiResponse<any>>;
    private getCategoryLabel;
    private getCategoryDescription;
}
//# sourceMappingURL=service.service.d.ts.map