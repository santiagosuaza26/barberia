/**
 * Payment Controller
 * Handles HTTP requests for payment and billing operations
 */

import { Request, Response, NextFunction } from 'express';
import { PaymentService } from '@/services/payment.service';
import { AppError, asyncHandler } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import {
  CreatePaymentDto,
  UpdatePaymentDto,
  PaymentParamsDto,
  PaymentQueryDto,
  CreateInvoiceDto,
  InvoiceParamsDto,
  RefundPaymentDto,
} from '@/models/dto/payment.dto';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

export class PaymentController {
  private paymentService: PaymentService;

  constructor() {
    this.paymentService = new PaymentService();
  }

  /**
   * Get all payments
   */
  public getAll = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const query = req.query as any;
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;

    const filters = {
      status: query.status as PaymentStatus,
      method: query.method as PaymentMethod,
      dateFrom: query.dateFrom as string,
      dateTo: query.dateTo as string,
      clientId: query.clientId as string,
      minAmount: query.minAmount ? parseFloat(query.minAmount) : undefined,
      maxAmount: query.maxAmount ? parseFloat(query.maxAmount) : undefined,
    };

    const result = await this.paymentService.getAllPayments(page, limit, filters);

    res.status(200).json(result);
  });

  /**
   * Get payment by ID
   */
  public getById = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.paymentService.getPaymentById(id);

    res.status(200).json(result);
  });

  /**
   * Create new payment
   */
  public create = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const paymentData: CreatePaymentDto = req.body;

    const result = await this.paymentService.createPayment({
      appointmentId: paymentData.appointmentId,
      clientId: paymentData.clientId,
      amount: paymentData.amount,
      method: paymentData.method.toUpperCase() as PaymentMethod,
      transactionId: paymentData.transactionId,
      invoiceNumber: paymentData.invoiceNumber,
      notes: paymentData.notes,
    });

    res.status(201).json(result);
  });

  /**
   * Update payment
   */
  public update = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const updateData: UpdatePaymentDto = req.body;

    const result = await this.paymentService.updatePayment(id, {
      ...updateData,
      status: updateData.status?.toUpperCase() as PaymentStatus,
    });

    res.status(200).json(result);
  });

  /**
   * Process payment (mark as completed)
   */
  public processPayment = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { transactionId } = req.body;

    const result = await this.paymentService.processPayment(id, transactionId);

    res.status(200).json(result);
  });

  /**
   * Refund payment
   */
  public refundPayment = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { reason, notes }: RefundPaymentDto = req.body;

    const result = await this.paymentService.refundPayment(id, reason, notes);

    res.status(200).json(result);
  });

  /**
   * Get all invoices
   */
  public getInvoices = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const query = req.query as any;
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;

    const filters = {
      clientId: query.clientId as string,
      dateFrom: query.dateFrom as string,
      dateTo: query.dateTo as string,
      invoiceNumber: query.invoiceNumber as string,
    };

    const result = await this.paymentService.getAllInvoices(page, limit, filters);

    res.status(200).json(result);
  });

  /**
   * Get invoice by ID
   */
  public getInvoiceById = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.paymentService.getInvoiceById(id);

    res.status(200).json(result);
  });

  /**
   * Create new invoice
   */
  public createInvoice = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const invoiceData: CreateInvoiceDto = req.body;

    const result = await this.paymentService.createInvoice({
      appointmentId: invoiceData.appointmentId,
      clientId: invoiceData.clientId,
      invoiceNumber: invoiceData.invoiceNumber,
      notes: invoiceData.notes,
    });

    res.status(201).json(result);
  });

  /**
   * Generate invoice PDF
   */
  public generateInvoicePDF = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.paymentService.generateInvoicePDF(id);

    // Set appropriate headers for PDF response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${id}.pdf"`);

    res.status(200).json(result);
  });

  /**
   * Get payment statistics
   */
  public getStats = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    const result = await this.paymentService.getPaymentStats(
      dateFrom as string,
      dateTo as string
    );

    res.status(200).json(result);
  });

  /**
   * Get payments by client
   */
  public getByClient = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { clientId } = req.params as { clientId: string };

    const result = await this.paymentService.getPaymentsByClient(clientId);

    res.status(200).json(result);
  });

  /**
   * Get daily sales report
   */
  public getDailySales = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { date } = req.query;

    const result = await this.paymentService.getDailySales(date as string);

    res.status(200).json(result);
  });

  /**
   * Get payments by method
   */
  public getByMethod = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { method } = req.params;

    if (!Object.values(PaymentMethod).includes(method as PaymentMethod)) {
      throw new AppError('Invalid payment method', 400, 'INVALID_PAYMENT_METHOD');
    }

    const result = await this.paymentService.getAllPayments(1, 100, {
      method: method as PaymentMethod,
    });

    res.status(200).json(result);
  });

  /**
   * Get payments by status
   */
  public getByStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { status } = req.params;

    if (!Object.values(PaymentStatus).includes(status as PaymentStatus)) {
      throw new AppError('Invalid payment status', 400, 'INVALID_PAYMENT_STATUS');
    }

    const result = await this.paymentService.getAllPayments(1, 100, {
      status: status as PaymentStatus,
    });

    res.status(200).json(result);
  });

  /**
   * Get pending payments
   */
  public getPending = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.paymentService.getAllPayments(1, 100, {
      status: PaymentStatus.PENDING,
    });

    res.status(200).json(result);
  });

  /**
   * Get completed payments
   */
  public getCompleted = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.paymentService.getAllPayments(1, 100, {
      status: PaymentStatus.COMPLETED,
    });

    res.status(200).json(result);
  });

  /**
   * Get refunded payments
   */
  public getRefunded = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.paymentService.getAllPayments(1, 100, {
      status: PaymentStatus.REFUNDED,
    });

    res.status(200).json(result);
  });

  /**
   * Get failed payments
   */
  public getFailed = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.paymentService.getAllPayments(1, 100, {
      status: PaymentStatus.FAILED,
    });

    res.status(200).json(result);
  });

  /**
   * Get payments by date range
   */
  public getByDateRange = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    if (!dateFrom || !dateTo) {
      throw new AppError('Both dateFrom and dateTo are required', 400, 'DATE_RANGE_REQUIRED');
    }

    const result = await this.paymentService.getAllPayments(1, 100, {
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
    });

    res.status(200).json(result);
  });

  /**
   * Get payments by amount range
   */
  public getByAmountRange = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { min, max } = req.query;

    const filters = {
      minAmount: min ? parseFloat(min as string) : undefined,
      maxAmount: max ? parseFloat(max as string) : undefined,
    };

    const result = await this.paymentService.getAllPayments(1, 100, filters);

    res.status(200).json(result);
  });

  /**
   * Search payments
   */
  public search = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { q, status, method } = req.query;

    if (!q || typeof q !== 'string') {
      throw new AppError('Search query is required', 400, 'SEARCH_QUERY_REQUIRED');
    }

    // For payments search, we'll search by client name, invoice number, or transaction ID
    // This would require a more complex search implementation
    const result: ApiResponse<any[]> = {
      success: true,
      data: [],
      message: 'Búsqueda de pagos completada',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get payment summary for dashboard
   */
  public getSummary = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    const statsResult = await this.paymentService.getPaymentStats(
      dateFrom as string,
      dateTo as string
    );

    if (!statsResult.success || !statsResult.data) {
      throw new AppError('Error retrieving payment statistics', 500, 'STATS_ERROR');
    }

    const summary = {
      totalPayments: statsResult.data.totalPayments,
      totalRevenue: statsResult.data.totalRevenue,
      averagePayment: statsResult.data.averagePayment,
      completedPayments: statsResult.data.statusBreakdown.find((s: any) => s.status === 'completed')?.count || 0,
      pendingPayments: statsResult.data.statusBreakdown.find((s: any) => s.status === 'pending')?.count || 0,
      failedPayments: statsResult.data.statusBreakdown.find((s: any) => s.status === 'failed')?.count || 0,
    };

    const result: ApiResponse<any> = {
      success: true,
      data: summary,
      message: 'Resumen de pagos obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Export payments data
   */
  public exportPayments = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { format = 'json', dateFrom, dateTo } = req.query;

    const result = await this.paymentService.getAllPayments(1, 1000, {
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
    });

    if (!result.success || !result.data) {
      throw new AppError('Error retrieving payments data', 500, 'EXPORT_ERROR');
    }

    // In a real application, you would format the data according to the requested format
    const exportData = {
      format,
      payments: result.data,
      exportedAt: new Date().toISOString(),
      totalPayments: result.data.length,
      filters: {
        dateFrom: dateFrom as string,
        dateTo: dateTo as string,
      },
    };

    res.status(200).json({
      success: true,
      data: exportData,
      message: 'Datos de pagos exportados exitosamente',
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * Get revenue by method
   */
  public getRevenueByMethod = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    const statsResult = await this.paymentService.getPaymentStats(
      dateFrom as string,
      dateTo as string
    );

    if (!statsResult.success || !statsResult.data) {
      throw new AppError('Error retrieving payment statistics', 500, 'STATS_ERROR');
    }

    const methodRevenue = statsResult.data.methodBreakdown.map((method: any) => ({
      method: method.method,
      revenue: method.totalAmount,
      count: method.count,
      percentage: ((method.totalAmount / statsResult.data.totalRevenue) * 100).toFixed(2),
    }));

    const result: ApiResponse<any[]> = {
      success: true,
      data: methodRevenue,
      message: 'Ingresos por método de pago obtenidos exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get revenue by date
   */
  public getRevenueByDate = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    if (!dateFrom || !dateTo) {
      throw new AppError('Both dateFrom and dateTo are required', 400, 'DATE_RANGE_REQUIRED');
    }

    // Get payments for date range
    const result = await this.paymentService.getAllPayments(1, 1000, {
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      status: PaymentStatus.COMPLETED,
    });

    if (!result.success || !result.data) {
      throw new AppError('Error retrieving payments data', 500, 'REVENUE_ERROR');
    }

    // Group by date
    const revenueByDate: { [key: string]: { count: number; total: number } } = {};

    result.data.forEach((payment: any) => {
      const date = payment.createdAt.split('T')[0];
      if (!revenueByDate[date]) {
        revenueByDate[date] = { count: 0, total: 0 };
      }
      revenueByDate[date].count += 1;
      revenueByDate[date].total += Number(payment.amount);
    });

    const revenueData = Object.entries(revenueByDate).map(([date, data]) => ({
      date,
      count: data.count,
      total: data.total,
    }));

    const responseResult: ApiResponse<any[]> = {
      success: true,
      data: revenueData,
      message: 'Ingresos por fecha obtenidos exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(responseResult);
  });

  /**
   * Get top clients by payments
   */
  public getTopClients = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { limit = 10 } = req.query;

    // This would require a more complex query to aggregate payments by client
    // For now, return a placeholder response
    const result: ApiResponse<any[]> = {
      success: true,
      data: [],
      message: 'Top clientes obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get payment methods usage
   */
  public getPaymentMethodsUsage = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    const statsResult = await this.paymentService.getPaymentStats(
      dateFrom as string,
      dateTo as string
    );

    if (!statsResult.success || !statsResult.data) {
      throw new AppError('Error retrieving payment statistics', 500, 'STATS_ERROR');
    }

    const methodUsage = statsResult.data.methodBreakdown.map((method: any) => ({
      method: method.method,
      count: method.count,
      totalAmount: method.totalAmount,
      percentage: ((method.count / statsResult.data.totalPayments) * 100).toFixed(2),
    }));

    const result: ApiResponse<any[]> = {
      success: true,
      data: methodUsage,
      message: 'Uso de métodos de pago obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get monthly revenue report
   */
  public getMonthlyRevenue = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { year, month } = req.query;

    if (!year || !month) {
      throw new AppError('Year and month are required', 400, 'YEAR_MONTH_REQUIRED');
    }

    // Helper function to safely convert query param to string
    const safeStringValue = (value: any): string | null => {
      if (value === null || value === undefined) return null;
      if (typeof value === 'string') return value.trim();
      if (Array.isArray(value) && value.length > 0) return String(value[0]).trim();
      return String(value).trim();
    };

    const yearStr = safeStringValue(year);
    const monthStr = safeStringValue(month);

    if (!yearStr || !monthStr) {
      throw new AppError('Year and month are required', 400, 'YEAR_MONTH_REQUIRED');
    }

    // Validate year format (4 digits, reasonable range)
    const yearNum = parseInt(yearStr);
    if (isNaN(yearNum) || yearNum < 1900 || yearNum > 2100) {
      throw new AppError('Year must be a valid number between 1900 and 2100', 400, 'INVALID_YEAR');
    }

    // Validate month format (1-12)
    const monthNum = parseInt(monthStr);
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      throw new AppError('Month must be a valid number between 1 and 12', 400, 'INVALID_MONTH');
    }

    // Ensure valid date construction
    const startDate = `${yearNum}-${monthNum.toString().padStart(2, '0')}-01`;

    // Create end date using the last day of the month
    const endDateObj = new Date(yearNum, monthNum, 0); // Day 0 gives last day of previous month
    if (isNaN(endDateObj.getTime())) {
      throw new AppError('Invalid date calculation', 400, 'INVALID_DATE');
    }

    const endDate = endDateObj.toISOString().split('T')[0];

    const result = await this.paymentService.getAllPayments(1, 1000, {
      dateFrom: startDate,
      dateTo: endDate,
      status: PaymentStatus.COMPLETED,
    });

    if (!result.success || !result.data) {
      throw new AppError('Error retrieving monthly payments', 500, 'MONTHLY_ERROR');
    }

    const totalRevenue = result.data.reduce((sum: number, payment: any) => sum + Number(payment.amount), 0);
    const paymentCount = result.data.length;

    const responseResult: ApiResponse<any> = {
      success: true,
      data: {
        year: yearNum,
        month: monthNum,
        totalRevenue,
        paymentCount,
        averagePayment: paymentCount > 0 ? totalRevenue / paymentCount : 0,
        payments: result.data,
      },
      message: 'Reporte mensual de ingresos obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(responseResult);
  });

  /**
   * Get cash flow report
   */
  public getCashFlow = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    if (!dateFrom || !dateTo) {
      throw new AppError('Both dateFrom and dateTo are required', 400, 'DATE_RANGE_REQUIRED');
    }

    const result = await this.paymentService.getAllPayments(1, 1000, {
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
    });

    if (!result.success || !result.data) {
      throw new AppError('Error retrieving cash flow data', 500, 'CASH_FLOW_ERROR');
    }

    const cashFlow = {
      period: {
        from: dateFrom,
        to: dateTo,
      },
      summary: {
        totalIncome: result.data
          .filter((p: any) => p.status === 'completed')
          .reduce((sum: number, p: any) => sum + Number(p.amount), 0),
        totalRefunds: result.data
          .filter((p: any) => p.status === 'refunded')
          .reduce((sum: number, p: any) => sum + Number(p.amount), 0),
        netIncome: 0, // Would be calculated as income - refunds
      },
      payments: result.data,
    };

    cashFlow.summary.netIncome = cashFlow.summary.totalIncome - cashFlow.summary.totalRefunds;

    const responseResult: ApiResponse<any> = {
      success: true,
      data: cashFlow,
      message: 'Reporte de flujo de caja obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(responseResult);
  });
}