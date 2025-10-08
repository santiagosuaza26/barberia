/**
 * Inventory Service
 * Handles inventory management business logic
 */

import { prisma } from '@/config/database.config';
import { MovementType } from '@/models/dto/inventory.dto';
import { AppError } from '@/middleware/error.middleware';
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

export class InventoryService {
  /**
   * Get all products with filters
   */
  public async getAllProducts(
    page: number = 1,
    limit: number = 10,
    filters: ProductFilters = {}
  ): Promise<ApiResponse<any[]>> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};

      if (filters.category) {
        where.category = filters.category;
      }

      if (typeof filters.isActive === 'boolean') {
        where.isActive = filters.isActive;
      }

      // Note: lowStock filter is handled separately to avoid complex queries
      // Products with low stock will be filtered after retrieval if needed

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

      // Get total count
      const total = await prisma.product.count({ where });

      // Get products
      const products = await prisma.product.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving products', 500, 'PRODUCT_RETRIEVAL_ERROR');
    }
  }

  /**
   * Get product by ID
   */
  public async getProductById(id: string): Promise<ApiResponse<any>> {
    try {
      const product = await prisma.product.findUnique({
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
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }

      return {
        success: true,
        data: product,
        message: 'Producto obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving product', 500, 'PRODUCT_RETRIEVAL_ERROR');
    }
  }

  /**
   * Create new product
   */
  public async createProduct(productData: CreateProductData): Promise<ApiResponse<any>> {
    try {
      // Check if SKU already exists
      const existingProduct = await prisma.product.findUnique({
        where: { sku: productData.sku },
      });

      if (existingProduct) {
        throw new AppError(
          'Product with this SKU already exists',
          409,
          'PRODUCT_SKU_EXISTS'
        );
      }

      const newProduct = await prisma.product.create({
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error creating product', 500, 'PRODUCT_CREATION_ERROR');
    }
  }

  /**
   * Update product
   */
  public async updateProduct(id: string, updateData: UpdateProductData): Promise<ApiResponse<any>> {
    try {
      // Check if product exists
      const existingProduct = await prisma.product.findUnique({
        where: { id },
      });

      if (!existingProduct) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }

      // Check for SKU conflicts if updating SKU
      if (updateData.sku && updateData.sku !== existingProduct.sku) {
        const skuConflict = await prisma.product.findUnique({
          where: { sku: updateData.sku },
        });

        if (skuConflict) {
          throw new AppError(
            'Product with this SKU already exists',
            409,
            'PRODUCT_SKU_EXISTS'
          );
        }
      }

      const updatedProduct = await prisma.product.update({
        where: { id },
        data: updateData,
      });

      return {
        success: true,
        data: updatedProduct,
        message: 'Producto actualizado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error updating product', 500, 'PRODUCT_UPDATE_ERROR');
    }
  }

  /**
   * Delete product
   */
  public async deleteProduct(id: string): Promise<ApiResponse<void>> {
    try {
      // Check if product exists
      const product = await prisma.product.findUnique({
        where: { id },
        select: { id: true, name: true, _count: { select: { inventoryMovements: true } } },
      });

      if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }

      // Check if product has movements
      if (product._count.inventoryMovements > 0) {
        throw new AppError(
          'Cannot delete product with existing inventory movements',
          409,
          'PRODUCT_HAS_MOVEMENTS'
        );
      }

      await prisma.product.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Producto eliminado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error deleting product', 500, 'PRODUCT_DELETE_ERROR');
    }
  }

  /**
   * Add stock to product
   */
  public async stockIn(
    productId: string,
    quantity: number,
    reason: string,
    userId: string
  ): Promise<ApiResponse<any>> {
    try {
      // Check if product exists
      const product = await prisma.product.findUnique({
        where: { id: productId },
        select: { id: true, name: true, currentStock: true },
      });

      if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }

      // Update product stock
      const newStock = product.currentStock + quantity;
      const updatedProduct = await prisma.product.update({
        where: { id: productId },
        data: { currentStock: newStock },
      });

      // Create inventory movement record
      await prisma.inventoryMovement.create({
        data: {
          productId,
          type: MovementType.ENTRADA,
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
            type: MovementType.ENTRADA,
            quantity,
            previousStock: product.currentStock,
            newStock,
          },
        },
        message: 'Stock agregado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error adding stock', 500, 'STOCK_IN_ERROR');
    }
  }

  /**
   * Remove stock from product
   */
  public async stockOut(
    productId: string,
    quantity: number,
    reason: string,
    userId: string,
    appointmentId?: string
  ): Promise<ApiResponse<any>> {
    try {
      // Check if product exists
      const product = await prisma.product.findUnique({
        where: { id: productId },
        select: { id: true, name: true, currentStock: true },
      });

      if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }

      // Check if sufficient stock
      if (product.currentStock < quantity) {
        throw new AppError(
          'Insufficient stock for this operation',
          400,
          'INSUFFICIENT_STOCK'
        );
      }

      // Update product stock
      const newStock = product.currentStock - quantity;
      const updatedProduct = await prisma.product.update({
        where: { id: productId },
        data: { currentStock: newStock },
      });

      // Create inventory movement record
      await prisma.inventoryMovement.create({
        data: {
          productId,
          type: MovementType.SALIDA,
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
            type: MovementType.SALIDA,
            quantity,
            previousStock: product.currentStock,
            newStock,
          },
        },
        message: 'Stock retirado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error removing stock', 500, 'STOCK_OUT_ERROR');
    }
  }

  /**
   * Get products with low stock
   */
  public async getLowStockProducts(): Promise<ApiResponse<any[]>> {
    try {
      const products = await prisma.product.findMany({
        where: {
          isActive: true,
          currentStock: {
            lte: prisma.product.fields.minStock,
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
    } catch (error) {
      throw new AppError('Error retrieving low stock products', 500, 'LOW_STOCK_ERROR');
    }
  }

  /**
   * Get inventory movements
   */
  public async getInventoryMovements(
    productId?: string,
    type?: MovementType,
    dateFrom?: string,
    dateTo?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<ApiResponse<any[]>> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};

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

      // Get total count
      const total = await prisma.inventoryMovement.count({ where });

      // Get movements
      const movements = await prisma.inventoryMovement.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving inventory movements', 500, 'MOVEMENTS_ERROR');
    }
  }

  /**
   * Get product categories
   */
  public async getProductCategories(): Promise<ApiResponse<any[]>> {
    try {
      const categories = await prisma.product.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving product categories', 500, 'CATEGORIES_ERROR');
    }
  }

  /**
   * Get inventory statistics
   */
  public async getInventoryStats(): Promise<ApiResponse<any>> {
    try {
      const stats = await prisma.product.aggregate({
        _count: { id: true },
        _sum: { currentStock: true, price: true },
        _avg: { currentStock: true, price: true },
        where: { isActive: true },
      });

      const lowStockCount = await prisma.product.count({
        where: {
          isActive: true,
          currentStock: { lte: prisma.product.fields.minStock },
        },
      });

      const categoryStats = await prisma.product.groupBy({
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
    } catch (error) {
      throw new AppError('Error retrieving inventory statistics', 500, 'INVENTORY_STATS_ERROR');
    }
  }

  /**
   * Adjust product stock (manual adjustment)
   */
  public async adjustStock(
    productId: string,
    newStock: number,
    reason: string,
    userId: string
  ): Promise<ApiResponse<any>> {
    try {
      // Check if product exists
      const product = await prisma.product.findUnique({
        where: { id: productId },
        select: { id: true, name: true, currentStock: true },
      });

      if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }

      const quantity = Math.abs(newStock - product.currentStock);
      const movementType = newStock > product.currentStock ? MovementType.ENTRADA : MovementType.SALIDA;

      // Update product stock
      const updatedProduct = await prisma.product.update({
        where: { id: productId },
        data: { currentStock: newStock },
      });

      // Create inventory movement record
      await prisma.inventoryMovement.create({
        data: {
          productId,
          type: MovementType.AJUSTE,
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error adjusting stock', 500, 'STOCK_ADJUSTMENT_ERROR');
    }
  }

  /**
   * Get products by category
   */
  public async getProductsByCategory(category: string): Promise<ApiResponse<any[]>> {
    try {
      const products = await prisma.product.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving products by category', 500, 'PRODUCTS_BY_CATEGORY_ERROR');
    }
  }

  /**
   * Search products
   */
  public async searchProducts(query: string): Promise<ApiResponse<any[]>> {
    try {
      const products = await prisma.product.findMany({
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
    } catch (error) {
      throw new AppError('Error searching products', 500, 'PRODUCT_SEARCH_ERROR');
    }
  }

  /**
   * Get product movement history
   */
  public async getProductMovements(
    productId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<ApiResponse<any[]>> {
    try {
      const skip = (page - 1) * limit;

      const movements = await prisma.inventoryMovement.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving product movements', 500, 'PRODUCT_MOVEMENTS_ERROR');
    }
  }

  /**
   * Bulk update products
   */
  public async bulkUpdateProducts(
    productIds: string[],
    updateData: Partial<UpdateProductData>
  ): Promise<ApiResponse<any[]>> {
    try {
      const results = [];

      for (const productId of productIds) {
        try {
          const updatedProduct = await prisma.product.update({
            where: { id: productId },
            data: updateData,
          });
          results.push({ id: productId, success: true, data: updatedProduct });
        } catch (error: any) {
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
    } catch (error) {
      throw new AppError('Error bulk updating products', 500, 'BULK_UPDATE_ERROR');
    }
  }

  /**
   * Toggle product active status
   */
  public async toggleProductStatus(id: string): Promise<ApiResponse<any>> {
    try {
      // Get current product
      const product = await prisma.product.findUnique({
        where: { id },
        select: { id: true, name: true, isActive: true },
      });

      if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }

      // Toggle status
      const updatedProduct = await prisma.product.update({
        where: { id },
        data: { isActive: !product.isActive },
      });

      return {
        success: true,
        data: updatedProduct,
        message: `Producto ${product.isActive ? 'desactivado' : 'activado'} exitosamente`,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error toggling product status', 500, 'STATUS_TOGGLE_ERROR');
    }
  }
}