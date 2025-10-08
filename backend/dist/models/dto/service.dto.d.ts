import { ServiceCategory } from '@/models/enums/service-category.enum';
export declare class CreateServiceDto {
    name: string;
    description?: string;
    category: ServiceCategory;
    duration?: number;
    price?: number;
    isActive?: boolean;
    imageUrl?: string;
    features?: string[];
}
export declare class UpdateServiceDto {
    name?: string;
    description?: string;
    category?: ServiceCategory;
    duration?: number;
    price?: number;
    isActive?: boolean;
    imageUrl?: string;
    features?: string[];
}
export declare class ServiceParamsDto {
    id: string;
}
export declare class ServiceQueryDto {
    category?: ServiceCategory;
    isActive?: boolean;
    minPrice?: number;
    maxPrice?: number;
    minDuration?: number;
    maxDuration?: number;
}
export declare class BulkUpdateServicesDto {
    serviceIds: string[];
    category?: ServiceCategory;
    isActive?: boolean;
    price?: number;
}
export declare class ServiceStatsDto {
    category?: ServiceCategory;
    activeOnly?: boolean;
}
//# sourceMappingURL=service.dto.d.ts.map