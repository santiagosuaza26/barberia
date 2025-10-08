import { Request, Response, NextFunction } from 'express';
export declare class PaymentController {
    private paymentService;
    constructor();
    getAll: (req: Request, res: Response, next: NextFunction) => void;
    getById: (req: Request, res: Response, next: NextFunction) => void;
    create: (req: Request, res: Response, next: NextFunction) => void;
    update: (req: Request, res: Response, next: NextFunction) => void;
    processPayment: (req: Request, res: Response, next: NextFunction) => void;
    refundPayment: (req: Request, res: Response, next: NextFunction) => void;
    getInvoices: (req: Request, res: Response, next: NextFunction) => void;
    getInvoiceById: (req: Request, res: Response, next: NextFunction) => void;
    createInvoice: (req: Request, res: Response, next: NextFunction) => void;
    generateInvoicePDF: (req: Request, res: Response, next: NextFunction) => void;
    getStats: (req: Request, res: Response, next: NextFunction) => void;
    getByClient: (req: Request, res: Response, next: NextFunction) => void;
    getDailySales: (req: Request, res: Response, next: NextFunction) => void;
    getByMethod: (req: Request, res: Response, next: NextFunction) => void;
    getByStatus: (req: Request, res: Response, next: NextFunction) => void;
    getPending: (req: Request, res: Response, next: NextFunction) => void;
    getCompleted: (req: Request, res: Response, next: NextFunction) => void;
    getRefunded: (req: Request, res: Response, next: NextFunction) => void;
    getFailed: (req: Request, res: Response, next: NextFunction) => void;
    getByDateRange: (req: Request, res: Response, next: NextFunction) => void;
    getByAmountRange: (req: Request, res: Response, next: NextFunction) => void;
    search: (req: Request, res: Response, next: NextFunction) => void;
    getSummary: (req: Request, res: Response, next: NextFunction) => void;
    exportPayments: (req: Request, res: Response, next: NextFunction) => void;
    getRevenueByMethod: (req: Request, res: Response, next: NextFunction) => void;
    getRevenueByDate: (req: Request, res: Response, next: NextFunction) => void;
    getTopClients: (req: Request, res: Response, next: NextFunction) => void;
    getPaymentMethodsUsage: (req: Request, res: Response, next: NextFunction) => void;
    getMonthlyRevenue: (req: Request, res: Response, next: NextFunction) => void;
    getCashFlow: (req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=payments.controller.d.ts.map