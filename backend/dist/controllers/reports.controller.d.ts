import { Request, Response, NextFunction } from 'express';
export declare class ReportController {
    private reportService;
    constructor();
    getDashboard: (req: Request, res: Response, next: NextFunction) => void;
    getAppointments: (req: Request, res: Response, next: NextFunction) => void;
    getRevenue: (req: Request, res: Response, next: NextFunction) => void;
    getBarbers: (req: Request, res: Response, next: NextFunction) => void;
    getInventory: (req: Request, res: Response, next: NextFunction) => void;
    getClients: (req: Request, res: Response, next: NextFunction) => void;
    generateReport: (req: Request, res: Response, next: NextFunction) => void;
    getBusinessMetrics: (req: Request, res: Response, next: NextFunction) => void;
    getPerformanceAnalytics: (req: Request, res: Response, next: NextFunction) => void;
    exportReport: (req: Request, res: Response, next: NextFunction) => void;
    getAppointmentTrends: (req: Request, res: Response, next: NextFunction) => void;
    getRevenueTrends: (req: Request, res: Response, next: NextFunction) => void;
    getServicePerformance: (req: Request, res: Response, next: NextFunction) => void;
    getClientAnalytics: (req: Request, res: Response, next: NextFunction) => void;
    getOperationalMetrics: (req: Request, res: Response, next: NextFunction) => void;
    getComparativeAnalysis: (req: Request, res: Response, next: NextFunction) => void;
    getRealTimeMetrics: (req: Request, res: Response, next: NextFunction) => void;
    getProductivityMetrics: (req: Request, res: Response, next: NextFunction) => void;
    getFinancialSummary: (req: Request, res: Response, next: NextFunction) => void;
    getGrowthMetrics: (req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=reports.controller.d.ts.map