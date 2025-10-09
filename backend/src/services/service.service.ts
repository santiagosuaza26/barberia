/**
 * Service Service
 * Handles service management business logic
 */

import { prisma } from '@/config/database.config';
import { ServiceCategory } from '@/models/enums/service-category.enum';
import { AppError } from '@/middleware/error.middleware';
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

export class ServiceService {
  /**
   * Get all services with filters
   */
  public async getAllServices(filters: ServiceFilters = {}): Promise<ApiResponse<any[]>> {
    try {
      // Build where clause
      const where: any = {};

      if (filters.category) {
        where.category = filters.category;
      }

      if (typeof filters.isActive === 'boolean') {
        where.isActive = filters.isActive;
      }

      if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        where.price = {};
        if (filters.minPrice !== undefined) {
          where.price.gte = filters.minPrice;
        }
        if (filters.maxPrice !== undefined) {
          where.price.lte = filters.maxPrice;
        }
      }

      if (filters.minDuration !== undefined || filters.maxDuration !== undefined) {
        where.duration = {};
        if (filters.minDuration !== undefined) {
          where.duration.gte = filters.minDuration;
        }
        if (filters.maxDuration !== undefined) {
          where.duration.lte = filters.maxDuration;
        }
      }

      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { description: { contains: filters.search, mode: 'insensitive' } },
        ];
      }

      const services = await prisma.service.findMany({
        where,
        orderBy: [
          { isActive: 'desc' },
          { category: 'asc' },
          { name: 'asc' }
        ],
      });

      return {
        success: true,
        data: services,
        message: 'Servicios obtenidos exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving services', 500, 'SERVICE_RETRIEVAL_ERROR');
    }
  }

  /**
   * Get service by ID
   */
  public async getServiceById(id: string): Promise<ApiResponse<any>> {
    try {
      const service = await prisma.service.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              appointments: true,
            }
          }
        },
      });

      if (!service) {
        throw new AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
      }

      return {
        success: true,
        data: service,
        message: 'Servicio obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving service', 500, 'SERVICE_RETRIEVAL_ERROR');
    }
  }

  /**
   * Create new service
   */
  public async createService(serviceData: CreateServiceData): Promise<ApiResponse<any>> {
    try {
      // Check if service name already exists
      const existingService = await prisma.service.findFirst({
        where: { name: serviceData.name },
      });

      if (existingService) {
        throw new AppError(
          'Service with this name already exists',
          409,
          'SERVICE_EXISTS'
        );
      }

      const newService = await prisma.service.create({
        data: {
          name: serviceData.name,
          description: serviceData.description,
          category: serviceData.category,
          duration: serviceData.duration || 60, // Default 60 minutes
          price: serviceData.price || 0,
          isActive: serviceData.isActive !== false, // Default true
          imageUrl: serviceData.imageUrl,
          features: serviceData.features || [],
        },
      });

      return {
        success: true,
        data: newService,
        message: 'Servicio creado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error creating service', 500, 'SERVICE_CREATION_ERROR');
    }
  }

  /**
   * Update service
   */
  public async updateService(id: string, updateData: UpdateServiceData): Promise<ApiResponse<any>> {
    try {
      // Check if service exists
      const existingService = await prisma.service.findUnique({
        where: { id },
      });

      if (!existingService) {
        throw new AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
      }

      // Check for name conflicts if updating name
      if (updateData.name && updateData.name !== existingService.name) {
        const nameConflict = await prisma.service.findFirst({
          where: {
            name: updateData.name,
            id: { not: id }
          },
        });

        if (nameConflict) {
          throw new AppError(
            'Service with this name already exists',
            409,
            'SERVICE_NAME_EXISTS'
          );
        }
      }

      const updatedService = await prisma.service.update({
        where: { id },
        data: updateData,
      });

      return {
        success: true,
        data: updatedService,
        message: 'Servicio actualizado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error updating service', 500, 'SERVICE_UPDATE_ERROR');
    }
  }

  /**
   * Delete service
   */
  public async deleteService(id: string): Promise<ApiResponse<void>> {
    try {
      // Check if service exists
      const service = await prisma.service.findUnique({
        where: { id },
        select: { id: true, name: true, _count: { select: { appointments: true } } },
      });

      if (!service) {
        throw new AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
      }

      // Check if service has appointments
      if (service._count.appointments > 0) {
        throw new AppError(
          'Cannot delete service with existing appointments',
          409,
          'SERVICE_HAS_APPOINTMENTS'
        );
      }

      await prisma.service.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Servicio eliminado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error deleting service', 500, 'SERVICE_DELETE_ERROR');
    }
  }

  /**
   * Get service categories
   */
  public async getServiceCategories(): Promise<ApiResponse<any[]>> {
    try {
      const categories = Object.values(ServiceCategory).map(category => ({
        value: category,
        label: this.getCategoryLabel(category),
        description: this.getCategoryDescription(category),
      }));

      return {
        success: true,
        data: categories,
        message: 'Categorías obtenidas exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving service categories', 500, 'CATEGORIES_ERROR');
    }
  }

  /**
   * Get services by category
   */
  public async getServicesByCategory(category: ServiceCategory): Promise<ApiResponse<any[]>> {
    try {
      const services = await prisma.service.findMany({
        where: {
          category,
          isActive: true,
        },
        orderBy: { name: 'asc' },
      });

      return {
        success: true,
        data: services,
        message: 'Servicios por categoría obtenidos exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving services by category', 500, 'SERVICES_BY_CATEGORY_ERROR');
    }
  }

  /**
   * Get popular services (most used in appointments)
   */
  public async getPopularServices(limit: number = 10): Promise<ApiResponse<any[]>> {
    try {
      const services = await prisma.service.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: {
              appointments: {
                where: {
                  status: {
                    in: ['COMPLETED', 'CONFIRMED']
                  }
                }
              }
            }
          }
        },
        orderBy: {
          appointments: {
            _count: 'desc'
          }
        },
        take: limit,
      });

      const servicesWithCount = services.map(service => ({
        ...service,
        appointmentCount: service._count.appointments,
      }));

      return {
        success: true,
        data: servicesWithCount,
        message: 'Servicios populares obtenidos exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving popular services', 500, 'POPULAR_SERVICES_ERROR');
    }
  }

  /**
   * Bulk update services
   */
  public async bulkUpdateServices(
    serviceIds: string[],
    updateData: Partial<UpdateServiceData>
  ): Promise<ApiResponse<any[]>> {
    try {
      const results = [];

      for (const serviceId of serviceIds) {
        try {
          const updatedService = await prisma.service.update({
            where: { id: serviceId },
            data: updateData,
          });
          results.push({ id: serviceId, success: true, data: updatedService });
        } catch (error: any) {
          results.push({
            id: serviceId,
            success: false,
            error: error.message || 'Unknown error'
          });
        }
      }

      return {
        success: true,
        data: results,
        message: `Procesadas ${results.length} actualizaciones de servicios`,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error bulk updating services', 500, 'BULK_UPDATE_ERROR');
    }
  }

  /**
   * Toggle service active status
   */
  public async toggleServiceStatus(id: string): Promise<ApiResponse<any>> {
    try {
      // Get current service
      const service = await prisma.service.findUnique({
        where: { id },
        select: { id: true, name: true, isActive: true },
      });

      if (!service) {
        throw new AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
      }

      // Toggle status
      const updatedService = await prisma.service.update({
        where: { id },
        data: { isActive: !service.isActive },
      });

      return {
        success: true,
        data: updatedService,
        message: `Servicio ${service.isActive ? 'desactivado' : 'activado'} exitosamente`,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error toggling service status', 500, 'STATUS_TOGGLE_ERROR');
    }
  }

  /**
   * Get service statistics
   */
  public async getServiceStats(): Promise<ApiResponse<any>> {
    try {
      const stats = await prisma.service.aggregate({
        _count: { id: true },
        _avg: { price: true, duration: true },
        where: { isActive: true },
      });

      const categoryStats = await prisma.service.groupBy({
        by: ['category'],
        _count: { id: true },
        where: { isActive: true },
      });

      return {
        success: true,
        data: {
          totalServices: stats._count.id,
          averagePrice: stats._avg.price || 0,
          averageDuration: stats._avg.duration || 0,
          categoryBreakdown: categoryStats.map(cat => ({
            category: cat.category as ServiceCategory,
            count: cat._count.id,
            label: this.getCategoryLabel(cat.category as ServiceCategory),
          })),
        },
        message: 'Estadísticas de servicios obtenidas exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving service statistics', 500, 'SERVICE_STATS_ERROR');
    }
  }

  /**
   * Get category label in Spanish
   */
  private getCategoryLabel(category: ServiceCategory): string {
    const labels = {
      [ServiceCategory.CORTE]: 'Corte de Cabello',
      [ServiceCategory.BARBA]: 'Arreglo de Barba',
      [ServiceCategory.FACIAL]: 'Tratamiento Facial',
      [ServiceCategory.COMBO]: 'Combo Completo',
    };
    return labels[category] || category;
  }

  /**
   * Get category description
   */
  private getCategoryDescription(category: ServiceCategory): string {
    const descriptions = {
      [ServiceCategory.CORTE]: 'Servicios de corte y peinado de cabello',
      [ServiceCategory.BARBA]: 'Servicios de arreglo y cuidado de barba',
      [ServiceCategory.FACIAL]: 'Tratamientos faciales y cuidado de piel',
      [ServiceCategory.COMBO]: 'Paquetes combinados de múltiples servicios',
    };
    return descriptions[category] || '';
  }
}