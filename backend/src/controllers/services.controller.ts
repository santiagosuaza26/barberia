/**
 * Service Controller
 * Handles HTTP requests for service management operations
 */

import { Request, Response, NextFunction } from 'express';
import { prisma } from '@/config/database.config';
import { ServiceService } from '@/services/service.service';
import { AppError, asyncHandler } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import {
  CreateServiceDto,
  UpdateServiceDto,
  ServiceParamsDto,
  ServiceQueryDto,
  BulkUpdateServicesDto,
} from '@/models/dto/service.dto';
import { ServiceCategory } from '@/models/enums/service-category.enum';

export class ServiceController {
  private serviceService: ServiceService;

  constructor() {
    this.serviceService = new ServiceService();
  }

  /**
   * Get all services
   */
  public getAll = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const query = req.query as any;

    const filters = {
      category: query.category as ServiceCategory,
      isActive: query.isActive !== undefined ? query.isActive === 'true' : undefined,
      minPrice: query.minPrice ? parseFloat(query.minPrice) : undefined,
      maxPrice: query.maxPrice ? parseFloat(query.maxPrice) : undefined,
      minDuration: query.minDuration ? parseInt(query.minDuration) : undefined,
      maxDuration: query.maxDuration ? parseInt(query.maxDuration) : undefined,
      search: query.search as string,
    };

    const result = await this.serviceService.getAllServices(filters);

    res.status(200).json(result);
  });

  /**
   * Get service by ID
   */
  public getById = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.serviceService.getServiceById(id);

    res.status(200).json(result);
  });

  /**
   * Create new service
   */
  public create = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const serviceData: CreateServiceDto = req.body;

    const result = await this.serviceService.createService({
      name: serviceData.name,
      description: serviceData.description,
      category: serviceData.category,
      duration: serviceData.duration,
      price: serviceData.price,
      isActive: serviceData.isActive,
      imageUrl: serviceData.imageUrl,
      features: serviceData.features,
    });

    res.status(201).json(result);
  });

  /**
   * Update service
   */
  public update = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const updateData: UpdateServiceDto = req.body;

    const result = await this.serviceService.updateService(id, updateData);

    res.status(200).json(result);
  });

  /**
   * Delete service
   */
  public delete = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.serviceService.deleteService(id);

    res.status(200).json(result);
  });

  /**
   * Get service categories
   */
  public getCategories = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.serviceService.getServiceCategories();

    res.status(200).json(result);
  });

  /**
   * Get services by category
   */
  public getByCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { category } = req.params;

    if (!Object.values(ServiceCategory).includes(category as ServiceCategory)) {
      throw new AppError('Invalid service category', 400, 'INVALID_CATEGORY');
    }

    const result = await this.serviceService.getServicesByCategory(category as ServiceCategory);

    res.status(200).json(result);
  });

  /**
   * Get popular services
   */
  public getPopular = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { limit = 10 } = req.query;

    const result = await this.serviceService.getPopularServices(parseInt(limit as string));

    res.status(200).json(result);
  });

  /**
   * Toggle service active status
   */
  public toggleStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.serviceService.toggleServiceStatus(id);

    res.status(200).json(result);
  });

  /**
   * Bulk update services
   */
  public bulkUpdate = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { serviceIds, ...updateData }: BulkUpdateServicesDto = req.body;

    if (!Array.isArray(serviceIds) || serviceIds.length === 0) {
      throw new AppError('Service IDs array is required', 400, 'INVALID_SERVICE_IDS');
    }

    const result = await this.serviceService.bulkUpdateServices(serviceIds, updateData);

    res.status(200).json(result);
  });

  /**
   * Get service statistics
   */
  public getStats = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.serviceService.getServiceStats();

    res.status(200).json(result);
  });

  /**
   * Search services
   */
  public search = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { q, category, isActive, minPrice, maxPrice } = req.query;

    if (!q || typeof q !== 'string') {
      throw new AppError('Search query is required', 400, 'SEARCH_QUERY_REQUIRED');
    }

    const filters = {
      search: q,
      category: category as ServiceCategory,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
      minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
    };

    const result = await this.serviceService.getAllServices(filters);

    res.status(200).json(result);
  });

  /**
   * Get active services only
   */
  public getActive = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.serviceService.getAllServices({ isActive: true });

    res.status(200).json(result);
  });

  /**
   * Get services by price range
   */
  public getByPriceRange = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { min, max } = req.query;

    const filters = {
      minPrice: min ? parseFloat(min as string) : undefined,
      maxPrice: max ? parseFloat(max as string) : undefined,
      isActive: true,
    };

    const result = await this.serviceService.getAllServices(filters);

    res.status(200).json(result);
  });

  /**
   * Get services by duration range
   */
  public getByDurationRange = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { min, max } = req.query;

    const filters = {
      minDuration: min ? parseInt(min as string) : undefined,
      maxDuration: max ? parseInt(max as string) : undefined,
      isActive: true,
    };

    const result = await this.serviceService.getAllServices(filters);

    res.status(200).json(result);
  });

  /**
   * Duplicate service
   */
  public duplicate = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { name, category } = req.body;

    if (!name) {
      throw new AppError('New service name is required', 400, 'NAME_REQUIRED');
    }

    // Get original service
    const originalResult = await this.serviceService.getServiceById(id);
    if (!originalResult.success || !originalResult.data) {
      throw new AppError('Original service not found', 404, 'SERVICE_NOT_FOUND');
    }

    const originalService = originalResult.data;

    // Create new service with modified data
    const result = await this.serviceService.createService({
      name,
      description: originalService.description,
      category: category || originalService.category,
      duration: originalService.duration,
      price: originalService.price,
      isActive: false, // New services start as inactive
      imageUrl: originalService.imageUrl,
      features: originalService.features,
    });

    res.status(201).json(result);
  });

  /**
   * Get service usage statistics
   */
  public getUsageStats = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    // Get service with appointment count
    const serviceResult = await this.serviceService.getServiceById(id);
    if (!serviceResult.success || !serviceResult.data) {
      throw new AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
    }

    const service = serviceResult.data;

    // Get additional statistics
    const appointmentStats = await prisma.appointment.aggregate({
      where: {
        serviceId: id,
        status: { in: ['COMPLETED', 'CONFIRMED'] }
      },
      _count: { id: true },
      _avg: { price: true },
      _sum: { price: true },
    });

    const result: ApiResponse<any> = {
      success: true,
      data: {
        service: {
          id: service.id,
          name: service.name,
          category: service.category,
        },
        usage: {
          totalAppointments: service._count?.appointments || 0,
          completedAppointments: appointmentStats._count.id,
          averagePrice: appointmentStats._avg.price || 0,
          totalRevenue: appointmentStats._sum.price || 0,
        },
      },
      message: 'Estadísticas de uso del servicio obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });
}