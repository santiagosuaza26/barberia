import { Request, Response, NextFunction } from 'express';
export declare class ServiceController {
    private serviceService;
    constructor();
    getAll: (req: Request, res: Response, next: NextFunction) => void;
    getById: (req: Request, res: Response, next: NextFunction) => void;
    create: (req: Request, res: Response, next: NextFunction) => void;
    update: (req: Request, res: Response, next: NextFunction) => void;
    delete: (req: Request, res: Response, next: NextFunction) => void;
    getCategories: (req: Request, res: Response, next: NextFunction) => void;
    getByCategory: (req: Request, res: Response, next: NextFunction) => void;
    getPopular: (req: Request, res: Response, next: NextFunction) => void;
    toggleStatus: (req: Request, res: Response, next: NextFunction) => void;
    bulkUpdate: (req: Request, res: Response, next: NextFunction) => void;
    getStats: (req: Request, res: Response, next: NextFunction) => void;
    search: (req: Request, res: Response, next: NextFunction) => void;
    getActive: (req: Request, res: Response, next: NextFunction) => void;
    getByPriceRange: (req: Request, res: Response, next: NextFunction) => void;
    getByDurationRange: (req: Request, res: Response, next: NextFunction) => void;
    duplicate: (req: Request, res: Response, next: NextFunction) => void;
    getUsageStats: (req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=services.controller.d.ts.map