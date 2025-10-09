"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryController = void 0;
const inventory_service_1 = require("@/services/inventory.service");
const error_middleware_1 = require("@/middleware/error.middleware");
const inventory_dto_1 = require("@/models/dto/inventory.dto");
class InventoryController {
    inventoryService;
    constructor() {
        this.inventoryService = new inventory_service_1.InventoryService();
    }
    getAll = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const query = req.query;
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 10;
        const filters = {
            category: query.category,
            isActive: query.isActive !== undefined ? query.isActive === 'true' : undefined,
            lowStock: query.lowStock !== undefined ? query.lowStock === 'true' : undefined,
            minPrice: query.minPrice ? parseFloat(query.minPrice) : undefined,
            maxPrice: query.maxPrice ? parseFloat(query.maxPrice) : undefined,
            search: query.search,
        };
        const result = await this.inventoryService.getAllProducts(page, limit, filters);
        res.status(200).json(result);
    });
    getById = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.inventoryService.getProductById(id);
        res.status(200).json(result);
    });
    create = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const productData = req.body;
        const result = await this.inventoryService.createProduct({
            name: productData.name,
            description: productData.description,
            category: productData.category,
            sku: productData.sku,
            stock: productData.stock,
            minStock: productData.minStock,
            price: productData.price,
            supplier: productData.supplier,
            barcode: productData.barcode,
            imageUrl: productData.imageUrl,
            isActive: productData.isActive,
        });
        res.status(201).json(result);
    });
    update = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const updateData = req.body;
        const result = await this.inventoryService.updateProduct(id, updateData);
        res.status(200).json(result);
    });
    delete = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.inventoryService.deleteProduct(id);
        res.status(200).json(result);
    });
    stockIn = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { quantity, reason } = req.body;
        const userId = req.user?.id;
        if (!userId) {
            throw new error_middleware_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const result = await this.inventoryService.stockIn(id, quantity, reason, userId);
        res.status(200).json(result);
    });
    stockOut = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { quantity, reason, appointmentId } = req.body;
        const userId = req.user?.id;
        if (!userId) {
            throw new error_middleware_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const result = await this.inventoryService.stockOut(id, quantity, reason, userId, appointmentId);
        res.status(200).json(result);
    });
    getLowStock = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.inventoryService.getLowStockProducts();
        res.status(200).json(result);
    });
    getMovements = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { productId, type, dateFrom, dateTo, page = 1, limit = 10 } = req.query;
        const result = await this.inventoryService.getInventoryMovements(productId, type && typeof type === 'string' ? type : undefined, dateFrom, dateTo, parseInt(page), parseInt(limit));
        res.status(200).json(result);
    });
    getCategories = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.inventoryService.getProductCategories();
        res.status(200).json(result);
    });
    getByCategory = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { category } = req.params;
        const result = await this.inventoryService.getProductsByCategory(category);
        res.status(200).json(result);
    });
    search = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { q } = req.query;
        if (!q || typeof q !== 'string') {
            throw new error_middleware_1.AppError('Search query is required', 400, 'SEARCH_QUERY_REQUIRED');
        }
        const result = await this.inventoryService.searchProducts(q);
        res.status(200).json(result);
    });
    getStats = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.inventoryService.getInventoryStats();
        res.status(200).json(result);
    });
    toggleStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.inventoryService.toggleProductStatus(id);
        res.status(200).json(result);
    });
    adjustStock = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { newStock, reason } = req.body;
        const userId = req.user?.id;
        if (!userId) {
            throw new error_middleware_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        if (newStock === undefined || newStock < 0) {
            throw new error_middleware_1.AppError('Valid new stock value is required', 400, 'INVALID_STOCK_VALUE');
        }
        const result = await this.inventoryService.adjustStock(id, newStock, reason, userId);
        res.status(200).json(result);
    });
    getProductMovements = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const result = await this.inventoryService.getProductMovements(id, parseInt(page), parseInt(limit));
        res.status(200).json(result);
    });
    bulkUpdate = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { productIds, type, quantity, reason, ...updateData } = req.body;
        if (!Array.isArray(productIds) || productIds.length === 0) {
            throw new error_middleware_1.AppError('Product IDs array is required', 400, 'INVALID_PRODUCT_IDS');
        }
        const result = await this.inventoryService.bulkUpdateProducts(productIds, updateData);
        res.status(200).json(result);
    });
    getActive = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.inventoryService.getAllProducts(1, 100, { isActive: true });
        res.status(200).json(result);
    });
    getByPriceRange = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { min, max } = req.query;
        const filters = {
            minPrice: min ? parseFloat(min) : undefined,
            maxPrice: max ? parseFloat(max) : undefined,
            isActive: true,
        };
        const result = await this.inventoryService.getAllProducts(1, 100, filters);
        res.status(200).json(result);
    });
    getByStockLevel = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { level } = req.params;
        let filters;
        switch (level) {
            case 'low':
                filters = { lowStock: true, isActive: true };
                break;
            case 'out':
                filters = { isActive: true };
                break;
            case 'high':
                filters = { isActive: true };
                break;
            default:
                throw new error_middleware_1.AppError('Invalid stock level', 400, 'INVALID_STOCK_LEVEL');
        }
        const result = await this.inventoryService.getAllProducts(1, 100, filters);
        res.status(200).json(result);
    });
    getInventoryValue = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const statsResult = await this.inventoryService.getInventoryStats();
        if (!statsResult.success || !statsResult.data) {
            throw new error_middleware_1.AppError('Error retrieving inventory statistics', 500, 'STATS_ERROR');
        }
        const result = {
            success: true,
            data: {
                totalValue: statsResult.data.totalStockValue,
                totalQuantity: statsResult.data.totalStockQuantity,
            },
            message: 'Valor del inventario obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    exportInventory = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { format = 'json' } = req.query;
        const result = await this.inventoryService.getAllProducts(1, 1000, { isActive: true });
        if (!result.success || !result.data) {
            throw new error_middleware_1.AppError('Error retrieving inventory data', 500, 'EXPORT_ERROR');
        }
        res.status(200).json({
            success: true,
            data: {
                format,
                products: result.data,
                exportedAt: new Date().toISOString(),
                totalProducts: result.data.length,
            },
            message: 'Datos de inventario exportados exitosamente',
            timestamp: new Date().toISOString(),
        });
    });
    getAlerts = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const lowStockResult = await this.inventoryService.getLowStockProducts();
        const result = {
            success: true,
            data: {
                lowStock: lowStockResult.data,
                totalAlerts: lowStockResult.data?.length || 0,
            },
            message: 'Alertas de inventario obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    bulkStockMovement = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { productIds, type, quantity, reason } = req.body;
        const userId = req.user?.id;
        if (!userId) {
            throw new error_middleware_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        if (!Array.isArray(productIds) || productIds.length === 0) {
            throw new error_middleware_1.AppError('Product IDs array is required', 400, 'INVALID_PRODUCT_IDS');
        }
        const results = [];
        for (const productId of productIds) {
            try {
                let result;
                if (type === inventory_dto_1.MovementType.ENTRADA) {
                    result = await this.inventoryService.stockIn(productId, quantity, reason, userId);
                }
                else if (type === inventory_dto_1.MovementType.SALIDA) {
                    result = await this.inventoryService.stockOut(productId, quantity, reason, userId);
                }
                else {
                    throw new error_middleware_1.AppError('Invalid movement type for bulk operation', 400, 'INVALID_MOVEMENT_TYPE');
                }
                results.push({ id: productId, success: true, data: result.data });
            }
            catch (error) {
                results.push({
                    id: productId,
                    success: false,
                    error: error.message || 'Unknown error'
                });
            }
        }
        res.status(200).json({
            success: true,
            data: results,
            message: `Procesados ${results.length} movimientos de stock`,
            timestamp: new Date().toISOString(),
        });
    });
    getProductAvailability = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { appointmentId } = req.params;
        const result = {
            success: true,
            data: [],
            message: 'Disponibilidad de productos verificada',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    reserveProducts = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { appointmentId } = req.params;
        const { productReservations } = req.body;
        const userId = req.user?.id;
        if (!userId) {
            throw new error_middleware_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        if (!Array.isArray(productReservations)) {
            throw new error_middleware_1.AppError('Product reservations must be an array', 400, 'INVALID_RESERVATIONS');
        }
        const results = [];
        for (const reservation of productReservations) {
            try {
                const result = await this.inventoryService.stockOut(reservation.productId, reservation.quantity, `Reserva para cita ${appointmentId}`, userId, appointmentId);
                results.push({ productId: reservation.productId, success: true, data: result.data });
            }
            catch (error) {
                results.push({
                    productId: reservation.productId,
                    success: false,
                    error: error.message || 'Unknown error'
                });
            }
        }
        res.status(200).json({
            success: true,
            data: results,
            message: 'Productos reservados para la cita',
            timestamp: new Date().toISOString(),
        });
    });
}
exports.InventoryController = InventoryController;
//# sourceMappingURL=inventory.controller.js.map