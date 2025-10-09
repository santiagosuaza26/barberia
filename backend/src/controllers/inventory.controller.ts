/**
 * Inventory Controller
 * Handles HTTP requests for inventory management operations
 */

import { Request, Response, NextFunction } from 'express';
import { InventoryService } from '@/services/inventory.service';
import { AppError, asyncHandler } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductParamsDto,
  ProductQueryDto,
  StockInDto,
  StockOutDto,
  InventoryFiltersDto,
  BulkStockUpdateDto,
  MovementType,
} from '@/models/dto/inventory.dto';

export class InventoryController {
  private inventoryService: InventoryService;

  constructor() {
    this.inventoryService = new InventoryService();
  }

  /**
   * Get all products
   */
  public getAll = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const query = req.query as any;
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;

    const filters = {
      category: query.category as string,
      isActive: query.isActive !== undefined ? query.isActive === 'true' : undefined,
      lowStock: query.lowStock !== undefined ? query.lowStock === 'true' : undefined,
      minPrice: query.minPrice ? parseFloat(query.minPrice) : undefined,
      maxPrice: query.maxPrice ? parseFloat(query.maxPrice) : undefined,
      search: query.search as string,
    };

    const result = await this.inventoryService.getAllProducts(page, limit, filters);

    res.status(200).json(result);
  });

  /**
   * Get product by ID
   */
  public getById = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.inventoryService.getProductById(id);

    res.status(200).json(result);
  });

  /**
   * Create new product
   */
  public create = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const productData: CreateProductDto = req.body;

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

  /**
   * Update product
   */
  public update = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const updateData: UpdateProductDto = req.body;

    const result = await this.inventoryService.updateProduct(id, updateData);

    res.status(200).json(result);
  });

  /**
   * Delete product
   */
  public delete = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.inventoryService.deleteProduct(id);

    res.status(200).json(result);
  });

  /**
   * Add stock to product
   */
  public stockIn = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { quantity, reason }: StockInDto = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const result = await this.inventoryService.stockIn(id, quantity, reason, userId);

    res.status(200).json(result);
  });

  /**
   * Remove stock from product
   */
  public stockOut = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { quantity, reason, appointmentId }: StockOutDto = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const result = await this.inventoryService.stockOut(id, quantity, reason, userId, appointmentId);

    res.status(200).json(result);
  });

  /**
   * Get products with low stock
   */
  public getLowStock = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.inventoryService.getLowStockProducts();

    res.status(200).json(result);
  });

  /**
   * Get inventory movements
   */
  public getMovements = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { productId, type, dateFrom, dateTo, page = 1, limit = 10 } = req.query;

    const result = await this.inventoryService.getInventoryMovements(
      productId as string,
      type && typeof type === 'string' ? (type as MovementType) : undefined,
      dateFrom as string,
      dateTo as string,
      parseInt(page as string),
      parseInt(limit as string)
    );

    res.status(200).json(result);
  });

  /**
   * Get product categories
   */
  public getCategories = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.inventoryService.getProductCategories();

    res.status(200).json(result);
  });

  /**
   * Get products by category
   */
  public getByCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { category } = req.params as { category: string };

    const result = await this.inventoryService.getProductsByCategory(category);

    res.status(200).json(result);
  });

  /**
   * Search products
   */
  public search = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { q } = req.query;

    if (!q || typeof q !== 'string') {
      throw new AppError('Search query is required', 400, 'SEARCH_QUERY_REQUIRED');
    }

    const result = await this.inventoryService.searchProducts(q);

    res.status(200).json(result);
  });

  /**
   * Get inventory statistics
   */
  public getStats = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.inventoryService.getInventoryStats();

    res.status(200).json(result);
  });

  /**
   * Toggle product active status
   */
  public toggleStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.inventoryService.toggleProductStatus(id);

    res.status(200).json(result);
  });

  /**
   * Adjust product stock
   */
  public adjustStock = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { newStock, reason } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    if (newStock === undefined || newStock < 0) {
      throw new AppError('Valid new stock value is required', 400, 'INVALID_STOCK_VALUE');
    }

    const result = await this.inventoryService.adjustStock(id, newStock, reason, userId);

    res.status(200).json(result);
  });

  /**
   * Get product movement history
   */
  public getProductMovements = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { page = 1, limit = 10 } = req.query;

    const result = await this.inventoryService.getProductMovements(
      id,
      parseInt(page as string),
      parseInt(limit as string)
    );

    res.status(200).json(result);
  });

  /**
   * Bulk update products
   */
  public bulkUpdate = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { productIds, type, quantity, reason, ...updateData } = req.body;

    if (!Array.isArray(productIds) || productIds.length === 0) {
      throw new AppError('Product IDs array is required', 400, 'INVALID_PRODUCT_IDS');
    }

    const result = await this.inventoryService.bulkUpdateProducts(productIds, updateData);

    res.status(200).json(result);
  });

  /**
   * Get active products only
   */
  public getActive = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.inventoryService.getAllProducts(1, 100, { isActive: true });

    res.status(200).json(result);
  });

  /**
   * Get products by price range
   */
  public getByPriceRange = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { min, max } = req.query;

    const filters = {
      minPrice: min ? parseFloat(min as string) : undefined,
      maxPrice: max ? parseFloat(max as string) : undefined,
      isActive: true,
    };

    const result = await this.inventoryService.getAllProducts(1, 100, filters);

    res.status(200).json(result);
  });

  /**
   * Get products by stock level
   */
  public getByStockLevel = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { level } = req.params;

    let filters;
    switch (level) {
      case 'low':
        filters = { lowStock: true, isActive: true };
        break;
      case 'out':
        filters = { isActive: true };
        // Additional filter for out of stock would be added here
        break;
      case 'high':
        filters = { isActive: true };
        // Additional filter for high stock would be added here
        break;
      default:
        throw new AppError('Invalid stock level', 400, 'INVALID_STOCK_LEVEL');
    }

    const result = await this.inventoryService.getAllProducts(1, 100, filters);

    res.status(200).json(result);
  });

  /**
   * Get inventory value
   */
  public getInventoryValue = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const statsResult = await this.inventoryService.getInventoryStats();

    if (!statsResult.success || !statsResult.data) {
      throw new AppError('Error retrieving inventory statistics', 500, 'STATS_ERROR');
    }

    const result: ApiResponse<{ totalValue: number; totalQuantity: number }> = {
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

  /**
   * Export inventory data
   */
  public exportInventory = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { format = 'json' } = req.query;

    // Get all products for export
    const result = await this.inventoryService.getAllProducts(1, 1000, { isActive: true });

    if (!result.success || !result.data) {
      throw new AppError('Error retrieving inventory data', 500, 'EXPORT_ERROR');
    }

    // In a real application, you would format the data according to the requested format
    // For now, return JSON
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

  /**
   * Get inventory alerts
   */
  public getAlerts = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const lowStockResult = await this.inventoryService.getLowStockProducts();

    // You could add more alert types here (expired products, etc.)

    const result: ApiResponse<any> = {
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

  /**
   * Bulk stock movement
   */
  public bulkStockMovement = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { productIds, type, quantity, reason } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    if (!Array.isArray(productIds) || productIds.length === 0) {
      throw new AppError('Product IDs array is required', 400, 'INVALID_PRODUCT_IDS');
    }

    const results = [];

    for (const productId of productIds) {
      try {
        let result;
        if (type === MovementType.ENTRADA) {
          result = await this.inventoryService.stockIn(productId, quantity, reason, userId);
        } else if (type === MovementType.SALIDA) {
          result = await this.inventoryService.stockOut(productId, quantity, reason, userId);
        } else {
          throw new AppError('Invalid movement type for bulk operation', 400, 'INVALID_MOVEMENT_TYPE');
        }
        results.push({ id: productId, success: true, data: result.data });
      } catch (error: any) {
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

  /**
   * Get product availability for appointment
   */
  public getProductAvailability = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { appointmentId } = req.params;

    // Get appointment details to know which products might be needed
    // This is a placeholder implementation
    const result: ApiResponse<any[]> = {
      success: true,
      data: [],
      message: 'Disponibilidad de productos verificada',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Reserve products for appointment
   */
  public reserveProducts = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { appointmentId } = req.params;
    const { productReservations } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    // Validate product reservations format
    if (!Array.isArray(productReservations)) {
      throw new AppError('Product reservations must be an array', 400, 'INVALID_RESERVATIONS');
    }

    // Process each reservation
    const results = [];

    for (const reservation of productReservations) {
      try {
        const result = await this.inventoryService.stockOut(
          reservation.productId,
          reservation.quantity,
          `Reserva para cita ${appointmentId}`,
          userId,
          appointmentId
        );
        results.push({ productId: reservation.productId, success: true, data: result.data });
      } catch (error: any) {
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