"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryService = void 0;
const database_config_1 = require("@/config/database.config");
const inventory_dto_1 = require("@/models/dto/inventory.dto");
const error_middleware_1 = require("@/middleware/error.middleware");
class InventoryService {
    async getAllProducts(page = 1, limit = 10, filters = {}) {
        try {
            const skip = (page - 1) * limit;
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
            if (filters.search) {
                where.OR = [
                    { name: { contains: filters.search, mode: 'insensitive' } },
                    { description: { contains: filters.search, mode: 'insensitive' } },
                    { sku: { contains: filters.search, mode: 'insensitive' } },
                    { supplier: { contains: filters.search, mode: 'insensitive' } },
                ];
            }
            const total = await database_config_1.prisma.product.count({ where });
            const products = await database_config_1.prisma.product.findMany({
                where,
                orderBy: [
                    { isActive: 'desc' },
                    { category: 'asc' },
                    { name: 'asc' }
                ],
                skip,
                take: limit,
            });
            return {
                success: true,
                data: products,
                message: 'Productos obtenidos exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving products', 500, 'PRODUCT_RETRIEVAL_ERROR');
        }
    }
    async getProductById(id) {
        try {
            const product = await database_config_1.prisma.product.findUnique({
                where: { id },
                include: {
                    _count: {
                        select: {
                            inventoryMovements: true,
                        }
                    }
                },
            });
            if (!product) {
                throw new error_middleware_1.AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
            }
            return {
                success: true,
                data: product,
                message: 'Producto obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving product', 500, 'PRODUCT_RETRIEVAL_ERROR');
        }
    }
    async createProduct(productData) {
        try {
            const existingProduct = await database_config_1.prisma.product.findUnique({
                where: { sku: productData.sku },
            });
            if (existingProduct) {
                throw new error_middleware_1.AppError('Product with this SKU already exists', 409, 'PRODUCT_SKU_EXISTS');
            }
            const newProduct = await database_config_1.prisma.product.create({
                data: {
                    name: productData.name,
                    description: productData.description,
                    category: productData.category,
                    sku: productData.sku,
                    currentStock: productData.stock || 0,
                    minStock: productData.minStock || 5,
                    price: productData.price || 0,
                    supplier: productData.supplier,
                    barcode: productData.barcode,
                    imageUrl: productData.imageUrl,
                    isActive: productData.isActive !== false,
                },
            });
            return {
                success: true,
                data: newProduct,
                message: 'Producto creado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error creating product', 500, 'PRODUCT_CREATION_ERROR');
        }
    }
    async updateProduct(id, updateData) {
        try {
            const existingProduct = await database_config_1.prisma.product.findUnique({
                where: { id },
            });
            if (!existingProduct) {
                throw new error_middleware_1.AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
            }
            if (updateData.sku && updateData.sku !== existingProduct.sku) {
                const skuConflict = await database_config_1.prisma.product.findUnique({
                    where: { sku: updateData.sku },
                });
                if (skuConflict) {
                    throw new error_middleware_1.AppError('Product with this SKU already exists', 409, 'PRODUCT_SKU_EXISTS');
                }
            }
            const updatedProduct = await database_config_1.prisma.product.update({
                where: { id },
                data: updateData,
            });
            return {
                success: true,
                data: updatedProduct,
                message: 'Producto actualizado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error updating product', 500, 'PRODUCT_UPDATE_ERROR');
        }
    }
    async deleteProduct(id) {
        try {
            const product = await database_config_1.prisma.product.findUnique({
                where: { id },
                select: { id: true, name: true, _count: { select: { inventoryMovements: true } } },
            });
            if (!product) {
                throw new error_middleware_1.AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
            }
            if (product._count.inventoryMovements > 0) {
                throw new error_middleware_1.AppError('Cannot delete product with existing inventory movements', 409, 'PRODUCT_HAS_MOVEMENTS');
            }
            await database_config_1.prisma.product.delete({
                where: { id },
            });
            return {
                success: true,
                message: 'Producto eliminado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error deleting product', 500, 'PRODUCT_DELETE_ERROR');
        }
    }
    async stockIn(productId, quantity, reason, userId) {
        try {
            const product = await database_config_1.prisma.product.findUnique({
                where: { id: productId },
                select: { id: true, name: true, currentStock: true },
            });
            if (!product) {
                throw new error_middleware_1.AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
            }
            const newStock = product.currentStock + quantity;
            const updatedProduct = await database_config_1.prisma.product.update({
                where: { id: productId },
                data: { currentStock: newStock },
            });
            await database_config_1.prisma.inventoryMovement.create({
                data: {
                    productId,
                    type: inventory_dto_1.MovementType.ENTRADA,
                    quantity,
                    reason,
                    userId,
                },
            });
            return {
                success: true,
                data: {
                    product: updatedProduct,
                    movement: {
                        type: inventory_dto_1.MovementType.ENTRADA,
                        quantity,
                        previousStock: product.currentStock,
                        newStock,
                    },
                },
                message: 'Stock agregado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error adding stock', 500, 'STOCK_IN_ERROR');
        }
    }
    async stockOut(productId, quantity, reason, userId, appointmentId) {
        try {
            const product = await database_config_1.prisma.product.findUnique({
                where: { id: productId },
                select: { id: true, name: true, currentStock: true },
            });
            if (!product) {
                throw new error_middleware_1.AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
            }
            if (product.currentStock < quantity) {
                throw new error_middleware_1.AppError('Insufficient stock for this operation', 400, 'INSUFFICIENT_STOCK');
            }
            const newStock = product.currentStock - quantity;
            const updatedProduct = await database_config_1.prisma.product.update({
                where: { id: productId },
                data: { currentStock: newStock },
            });
            await database_config_1.prisma.inventoryMovement.create({
                data: {
                    productId,
                    type: inventory_dto_1.MovementType.SALIDA,
                    quantity,
                    reason,
                    userId,
                    appointmentId,
                },
            });
            return {
                success: true,
                data: {
                    product: updatedProduct,
                    movement: {
                        type: inventory_dto_1.MovementType.SALIDA,
                        quantity,
                        previousStock: product.currentStock,
                        newStock,
                    },
                },
                message: 'Stock retirado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error removing stock', 500, 'STOCK_OUT_ERROR');
        }
    }
    async getLowStockProducts() {
        try {
            const products = await database_config_1.prisma.product.findMany({
                where: {
                    isActive: true,
                    currentStock: {
                        lte: database_config_1.prisma.product.fields.minStock,
                    },
                },
                orderBy: [
                    { currentStock: 'asc' },
                    { name: 'asc' }
                ],
            });
            return {
                success: true,
                data: products,
                message: 'Productos con stock bajo obtenidos exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving low stock products', 500, 'LOW_STOCK_ERROR');
        }
    }
    async getInventoryMovements(productId, type, dateFrom, dateTo, page = 1, limit = 10) {
        try {
            const skip = (page - 1) * limit;
            const where = {};
            if (productId) {
                where.productId = productId;
            }
            if (type) {
                where.type = type;
            }
            if (dateFrom || dateTo) {
                where.createdAt = {};
                if (dateFrom) {
                    where.createdAt.gte = new Date(dateFrom);
                }
                if (dateTo) {
                    where.createdAt.lte = new Date(dateTo);
                }
            }
            const total = await database_config_1.prisma.inventoryMovement.count({ where });
            const movements = await database_config_1.prisma.inventoryMovement.findMany({
                where,
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            sku: true,
                            category: true,
                        },
                    },
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            client: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            });
            return {
                success: true,
                data: movements,
                message: 'Movimientos de inventario obtenidos exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving inventory movements', 500, 'MOVEMENTS_ERROR');
        }
    }
    async getProductCategories() {
        try {
            const categories = await database_config_1.prisma.product.findMany({
                where: { isActive: true },
                select: { category: true },
                distinct: ['category'],
                orderBy: { category: 'asc' },
            });
            const categoryList = categories.map(cat => cat.category);
            return {
                success: true,
                data: categoryList,
                message: 'Categorías obtenidas exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving product categories', 500, 'CATEGORIES_ERROR');
        }
    }
    async getInventoryStats() {
        try {
            const stats = await database_config_1.prisma.product.aggregate({
                _count: { id: true },
                _sum: { currentStock: true, price: true },
                _avg: { currentStock: true, price: true },
                where: { isActive: true },
            });
            const lowStockCount = await database_config_1.prisma.product.count({
                where: {
                    isActive: true,
                    currentStock: { lte: database_config_1.prisma.product.fields.minStock },
                },
            });
            const categoryStats = await database_config_1.prisma.product.groupBy({
                by: ['category'],
                _count: { id: true },
                _sum: { currentStock: true },
                where: { isActive: true },
            });
            return {
                success: true,
                data: {
                    totalProducts: stats._count.id,
                    totalStockValue: stats._sum.price || 0,
                    totalStockQuantity: stats._sum.currentStock || 0,
                    averageStock: stats._avg.currentStock || 0,
                    averagePrice: stats._avg.price || 0,
                    lowStockProducts: lowStockCount,
                    categoryBreakdown: categoryStats.map(cat => ({
                        category: cat.category,
                        count: cat._count.id,
                        totalStock: cat._sum.currentStock || 0,
                    })),
                },
                message: 'Estadísticas de inventario obtenidas exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving inventory statistics', 500, 'INVENTORY_STATS_ERROR');
        }
    }
    async adjustStock(productId, newStock, reason, userId) {
        try {
            const product = await database_config_1.prisma.product.findUnique({
                where: { id: productId },
                select: { id: true, name: true, currentStock: true },
            });
            if (!product) {
                throw new error_middleware_1.AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
            }
            const quantity = Math.abs(newStock - product.currentStock);
            const movementType = newStock > product.currentStock ? inventory_dto_1.MovementType.ENTRADA : inventory_dto_1.MovementType.SALIDA;
            const updatedProduct = await database_config_1.prisma.product.update({
                where: { id: productId },
                data: { currentStock: newStock },
            });
            await database_config_1.prisma.inventoryMovement.create({
                data: {
                    productId,
                    type: inventory_dto_1.MovementType.AJUSTE,
                    quantity,
                    reason,
                    userId,
                },
            });
            return {
                success: true,
                data: {
                    product: updatedProduct,
                    adjustment: {
                        previousStock: product.currentStock,
                        newStock,
                        difference: newStock - product.currentStock,
                    },
                },
                message: 'Stock ajustado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error adjusting stock', 500, 'STOCK_ADJUSTMENT_ERROR');
        }
    }
    async getProductsByCategory(category) {
        try {
            const products = await database_config_1.prisma.product.findMany({
                where: {
                    category,
                    isActive: true,
                },
                orderBy: { name: 'asc' },
            });
            return {
                success: true,
                data: products,
                message: 'Productos por categoría obtenidos exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving products by category', 500, 'PRODUCTS_BY_CATEGORY_ERROR');
        }
    }
    async searchProducts(query) {
        try {
            const products = await database_config_1.prisma.product.findMany({
                where: {
                    isActive: true,
                    OR: [
                        { name: { contains: query, mode: 'insensitive' } },
                        { description: { contains: query, mode: 'insensitive' } },
                        { sku: { contains: query, mode: 'insensitive' } },
                        { supplier: { contains: query, mode: 'insensitive' } },
                    ],
                },
                orderBy: { name: 'asc' },
                take: 20,
            });
            return {
                success: true,
                data: products,
                message: 'Búsqueda de productos completada',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error searching products', 500, 'PRODUCT_SEARCH_ERROR');
        }
    }
    async getProductMovements(productId, page = 1, limit = 10) {
        try {
            const skip = (page - 1) * limit;
            const movements = await database_config_1.prisma.inventoryMovement.findMany({
                where: { productId },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            client: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            });
            return {
                success: true,
                data: movements,
                message: 'Historial de movimientos obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving product movements', 500, 'PRODUCT_MOVEMENTS_ERROR');
        }
    }
    async bulkUpdateProducts(productIds, updateData) {
        try {
            const results = [];
            for (const productId of productIds) {
                try {
                    const updatedProduct = await database_config_1.prisma.product.update({
                        where: { id: productId },
                        data: updateData,
                    });
                    results.push({ id: productId, success: true, data: updatedProduct });
                }
                catch (error) {
                    results.push({
                        id: productId,
                        success: false,
                        error: error.message || 'Unknown error'
                    });
                }
            }
            return {
                success: true,
                data: results,
                message: `Procesadas ${results.length} actualizaciones de productos`,
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error bulk updating products', 500, 'BULK_UPDATE_ERROR');
        }
    }
    async toggleProductStatus(id) {
        try {
            const product = await database_config_1.prisma.product.findUnique({
                where: { id },
                select: { id: true, name: true, isActive: true },
            });
            if (!product) {
                throw new error_middleware_1.AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
            }
            const updatedProduct = await database_config_1.prisma.product.update({
                where: { id },
                data: { isActive: !product.isActive },
            });
            return {
                success: true,
                data: updatedProduct,
                message: `Producto ${product.isActive ? 'desactivado' : 'activado'} exitosamente`,
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error toggling product status', 500, 'STATUS_TOGGLE_ERROR');
        }
    }
}
exports.InventoryService = InventoryService;
//# sourceMappingURL=inventory.service.js.map