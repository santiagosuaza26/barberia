"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceController = void 0;
const database_config_1 = require("@/config/database.config");
const service_service_1 = require("@/services/service.service");
const error_middleware_1 = require("@/middleware/error.middleware");
const service_category_enum_1 = require("@/models/enums/service-category.enum");
class ServiceController {
    serviceService;
    constructor() {
        this.serviceService = new service_service_1.ServiceService();
    }
    getAll = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const query = req.query;
        const filters = {
            category: query.category,
            isActive: query.isActive !== undefined ? query.isActive === 'true' : undefined,
            minPrice: query.minPrice ? parseFloat(query.minPrice) : undefined,
            maxPrice: query.maxPrice ? parseFloat(query.maxPrice) : undefined,
            minDuration: query.minDuration ? parseInt(query.minDuration) : undefined,
            maxDuration: query.maxDuration ? parseInt(query.maxDuration) : undefined,
            search: query.search,
        };
        const result = await this.serviceService.getAllServices(filters);
        res.status(200).json(result);
    });
    getById = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.serviceService.getServiceById(id);
        res.status(200).json(result);
    });
    create = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const serviceData = req.body;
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
    update = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const updateData = req.body;
        const result = await this.serviceService.updateService(id, updateData);
        res.status(200).json(result);
    });
    delete = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.serviceService.deleteService(id);
        res.status(200).json(result);
    });
    getCategories = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.serviceService.getServiceCategories();
        res.status(200).json(result);
    });
    getByCategory = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { category } = req.params;
        if (!Object.values(service_category_enum_1.ServiceCategory).includes(category)) {
            throw new error_middleware_1.AppError('Invalid service category', 400, 'INVALID_CATEGORY');
        }
        const result = await this.serviceService.getServicesByCategory(category);
        res.status(200).json(result);
    });
    getPopular = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { limit = 10 } = req.query;
        const result = await this.serviceService.getPopularServices(parseInt(limit));
        res.status(200).json(result);
    });
    toggleStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.serviceService.toggleServiceStatus(id);
        res.status(200).json(result);
    });
    bulkUpdate = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { serviceIds, ...updateData } = req.body;
        if (!Array.isArray(serviceIds) || serviceIds.length === 0) {
            throw new error_middleware_1.AppError('Service IDs array is required', 400, 'INVALID_SERVICE_IDS');
        }
        const result = await this.serviceService.bulkUpdateServices(serviceIds, updateData);
        res.status(200).json(result);
    });
    getStats = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.serviceService.getServiceStats();
        res.status(200).json(result);
    });
    search = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { q, category, isActive, minPrice, maxPrice } = req.query;
        if (!q || typeof q !== 'string') {
            throw new error_middleware_1.AppError('Search query is required', 400, 'SEARCH_QUERY_REQUIRED');
        }
        const filters = {
            search: q,
            category: category,
            isActive: isActive !== undefined ? isActive === 'true' : undefined,
            minPrice: minPrice ? parseFloat(minPrice) : undefined,
            maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        };
        const result = await this.serviceService.getAllServices(filters);
        res.status(200).json(result);
    });
    getActive = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.serviceService.getAllServices({ isActive: true });
        res.status(200).json(result);
    });
    getByPriceRange = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { min, max } = req.query;
        const filters = {
            minPrice: min ? parseFloat(min) : undefined,
            maxPrice: max ? parseFloat(max) : undefined,
            isActive: true,
        };
        const result = await this.serviceService.getAllServices(filters);
        res.status(200).json(result);
    });
    getByDurationRange = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { min, max } = req.query;
        const filters = {
            minDuration: min ? parseInt(min) : undefined,
            maxDuration: max ? parseInt(max) : undefined,
            isActive: true,
        };
        const result = await this.serviceService.getAllServices(filters);
        res.status(200).json(result);
    });
    duplicate = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { name, category } = req.body;
        if (!name) {
            throw new error_middleware_1.AppError('New service name is required', 400, 'NAME_REQUIRED');
        }
        const originalResult = await this.serviceService.getServiceById(id);
        if (!originalResult.success || !originalResult.data) {
            throw new error_middleware_1.AppError('Original service not found', 404, 'SERVICE_NOT_FOUND');
        }
        const originalService = originalResult.data;
        const result = await this.serviceService.createService({
            name,
            description: originalService.description,
            category: category || originalService.category,
            duration: originalService.duration,
            price: originalService.price,
            isActive: false,
            imageUrl: originalService.imageUrl,
            features: originalService.features,
        });
        res.status(201).json(result);
    });
    getUsageStats = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const serviceResult = await this.serviceService.getServiceById(id);
        if (!serviceResult.success || !serviceResult.data) {
            throw new error_middleware_1.AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
        }
        const service = serviceResult.data;
        const appointmentStats = await database_config_1.prisma.appointment.aggregate({
            where: {
                serviceId: id,
                status: { in: ['COMPLETED', 'CONFIRMED'] }
            },
            _count: { id: true },
            _avg: { price: true },
            _sum: { price: true },
        });
        const result = {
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
exports.ServiceController = ServiceController;
//# sourceMappingURL=services.controller.js.map