import { Request, Response, NextFunction } from 'express';
export declare class InventoryController {
    private inventoryService;
    constructor();
    getAll: (req: Request, res: Response, next: NextFunction) => void;
    getById: (req: Request, res: Response, next: NextFunction) => void;
    create: (req: Request, res: Response, next: NextFunction) => void;
    update: (req: Request, res: Response, next: NextFunction) => void;
    delete: (req: Request, res: Response, next: NextFunction) => void;
    stockIn: (req: Request, res: Response, next: NextFunction) => void;
    stockOut: (req: Request, res: Response, next: NextFunction) => void;
    getLowStock: (req: Request, res: Response, next: NextFunction) => void;
    getMovements: (req: Request, res: Response, next: NextFunction) => void;
    getCategories: (req: Request, res: Response, next: NextFunction) => void;
    getByCategory: (req: Request, res: Response, next: NextFunction) => void;
    search: (req: Request, res: Response, next: NextFunction) => void;
    getStats: (req: Request, res: Response, next: NextFunction) => void;
    toggleStatus: (req: Request, res: Response, next: NextFunction) => void;
    adjustStock: (req: Request, res: Response, next: NextFunction) => void;
    getProductMovements: (req: Request, res: Response, next: NextFunction) => void;
    bulkUpdate: (req: Request, res: Response, next: NextFunction) => void;
    getActive: (req: Request, res: Response, next: NextFunction) => void;
    getByPriceRange: (req: Request, res: Response, next: NextFunction) => void;
    getByStockLevel: (req: Request, res: Response, next: NextFunction) => void;
    getInventoryValue: (req: Request, res: Response, next: NextFunction) => void;
    exportInventory: (req: Request, res: Response, next: NextFunction) => void;
    getAlerts: (req: Request, res: Response, next: NextFunction) => void;
    bulkStockMovement: (req: Request, res: Response, next: NextFunction) => void;
    getProductAvailability: (req: Request, res: Response, next: NextFunction) => void;
    reserveProducts: (req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=inventory.controller.d.ts.map