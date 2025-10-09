"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceService = void 0;
const database_config_1 = require("@/config/database.config");
const service_category_enum_1 = require("@/models/enums/service-category.enum");
const error_middleware_1 = require("@/middleware/error.middleware");
class ServiceService {
    async getAllServices(filters = {}) {
        try {
            const where = {};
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
            const services = await database_config_1.prisma.service.findMany({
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
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving services', 500, 'SERVICE_RETRIEVAL_ERROR');
        }
    }
    async getServiceById(id) {
        try {
            const service = await database_config_1.prisma.service.findUnique({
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
                throw new error_middleware_1.AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
            }
            return {
                success: true,
                data: service,
                message: 'Servicio obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving service', 500, 'SERVICE_RETRIEVAL_ERROR');
        }
    }
    async createService(serviceData) {
        try {
            const existingService = await database_config_1.prisma.service.findFirst({
                where: { name: serviceData.name },
            });
            if (existingService) {
                throw new error_middleware_1.AppError('Service with this name already exists', 409, 'SERVICE_EXISTS');
            }
            const newService = await database_config_1.prisma.service.create({
                data: {
                    name: serviceData.name,
                    description: serviceData.description,
                    category: serviceData.category,
                    duration: serviceData.duration || 60,
                    price: serviceData.price || 0,
                    isActive: serviceData.isActive !== false,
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
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error creating service', 500, 'SERVICE_CREATION_ERROR');
        }
    }
    async updateService(id, updateData) {
        try {
            const existingService = await database_config_1.prisma.service.findUnique({
                where: { id },
            });
            if (!existingService) {
                throw new error_middleware_1.AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
            }
            if (updateData.name && updateData.name !== existingService.name) {
                const nameConflict = await database_config_1.prisma.service.findFirst({
                    where: {
                        name: updateData.name,
                        id: { not: id }
                    },
                });
                if (nameConflict) {
                    throw new error_middleware_1.AppError('Service with this name already exists', 409, 'SERVICE_NAME_EXISTS');
                }
            }
            const updatedService = await database_config_1.prisma.service.update({
                where: { id },
                data: updateData,
            });
            return {
                success: true,
                data: updatedService,
                message: 'Servicio actualizado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error updating service', 500, 'SERVICE_UPDATE_ERROR');
        }
    }
    async deleteService(id) {
        try {
            const service = await database_config_1.prisma.service.findUnique({
                where: { id },
                select: { id: true, name: true, _count: { select: { appointments: true } } },
            });
            if (!service) {
                throw new error_middleware_1.AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
            }
            if (service._count.appointments > 0) {
                throw new error_middleware_1.AppError('Cannot delete service with existing appointments', 409, 'SERVICE_HAS_APPOINTMENTS');
            }
            await database_config_1.prisma.service.delete({
                where: { id },
            });
            return {
                success: true,
                message: 'Servicio eliminado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error deleting service', 500, 'SERVICE_DELETE_ERROR');
        }
    }
    async getServiceCategories() {
        try {
            const categories = Object.values(service_category_enum_1.ServiceCategory).map(category => ({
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
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving service categories', 500, 'CATEGORIES_ERROR');
        }
    }
    async getServicesByCategory(category) {
        try {
            const services = await database_config_1.prisma.service.findMany({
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
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving services by category', 500, 'SERVICES_BY_CATEGORY_ERROR');
        }
    }
    async getPopularServices(limit = 10) {
        try {
            const services = await database_config_1.prisma.service.findMany({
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
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving popular services', 500, 'POPULAR_SERVICES_ERROR');
        }
    }
    async bulkUpdateServices(serviceIds, updateData) {
        try {
            const results = [];
            for (const serviceId of serviceIds) {
                try {
                    const updatedService = await database_config_1.prisma.service.update({
                        where: { id: serviceId },
                        data: updateData,
                    });
                    results.push({ id: serviceId, success: true, data: updatedService });
                }
                catch (error) {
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
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error bulk updating services', 500, 'BULK_UPDATE_ERROR');
        }
    }
    async toggleServiceStatus(id) {
        try {
            const service = await database_config_1.prisma.service.findUnique({
                where: { id },
                select: { id: true, name: true, isActive: true },
            });
            if (!service) {
                throw new error_middleware_1.AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
            }
            const updatedService = await database_config_1.prisma.service.update({
                where: { id },
                data: { isActive: !service.isActive },
            });
            return {
                success: true,
                data: updatedService,
                message: `Servicio ${service.isActive ? 'desactivado' : 'activado'} exitosamente`,
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error toggling service status', 500, 'STATUS_TOGGLE_ERROR');
        }
    }
    async getServiceStats() {
        try {
            const stats = await database_config_1.prisma.service.aggregate({
                _count: { id: true },
                _avg: { price: true, duration: true },
                where: { isActive: true },
            });
            const categoryStats = await database_config_1.prisma.service.groupBy({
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
                        category: cat.category,
                        count: cat._count.id,
                        label: this.getCategoryLabel(cat.category),
                    })),
                },
                message: 'Estadísticas de servicios obtenidas exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving service statistics', 500, 'SERVICE_STATS_ERROR');
        }
    }
    getCategoryLabel(category) {
        const labels = {
            [service_category_enum_1.ServiceCategory.CORTE]: 'Corte de Cabello',
            [service_category_enum_1.ServiceCategory.BARBA]: 'Arreglo de Barba',
            [service_category_enum_1.ServiceCategory.FACIAL]: 'Tratamiento Facial',
            [service_category_enum_1.ServiceCategory.COMBO]: 'Combo Completo',
        };
        return labels[category] || category;
    }
    getCategoryDescription(category) {
        const descriptions = {
            [service_category_enum_1.ServiceCategory.CORTE]: 'Servicios de corte y peinado de cabello',
            [service_category_enum_1.ServiceCategory.BARBA]: 'Servicios de arreglo y cuidado de barba',
            [service_category_enum_1.ServiceCategory.FACIAL]: 'Tratamientos faciales y cuidado de piel',
            [service_category_enum_1.ServiceCategory.COMBO]: 'Paquetes combinados de múltiples servicios',
        };
        return descriptions[category] || '';
    }
}
exports.ServiceService = ServiceService;
//# sourceMappingURL=service.service.js.map