"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentController = void 0;
const payment_service_1 = require("@/services/payment.service");
const error_middleware_1 = require("@/middleware/error.middleware");
const client_1 = require("@prisma/client");
class PaymentController {
    paymentService;
    constructor() {
        this.paymentService = new payment_service_1.PaymentService();
    }
    getAll = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const query = req.query;
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 10;
        const filters = {
            status: query.status,
            method: query.method,
            dateFrom: query.dateFrom,
            dateTo: query.dateTo,
            clientId: query.clientId,
            minAmount: query.minAmount ? parseFloat(query.minAmount) : undefined,
            maxAmount: query.maxAmount ? parseFloat(query.maxAmount) : undefined,
        };
        const result = await this.paymentService.getAllPayments(page, limit, filters);
        res.status(200).json(result);
    });
    getById = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.paymentService.getPaymentById(id);
        res.status(200).json(result);
    });
    create = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const paymentData = req.body;
        const result = await this.paymentService.createPayment({
            appointmentId: paymentData.appointmentId,
            clientId: paymentData.clientId,
            amount: paymentData.amount,
            method: paymentData.method.toUpperCase(),
            transactionId: paymentData.transactionId,
            invoiceNumber: paymentData.invoiceNumber,
            notes: paymentData.notes,
        });
        res.status(201).json(result);
    });
    update = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const updateData = req.body;
        const result = await this.paymentService.updatePayment(id, {
            ...updateData,
            status: updateData.status?.toUpperCase(),
        });
        res.status(200).json(result);
    });
    processPayment = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { transactionId } = req.body;
        const result = await this.paymentService.processPayment(id, transactionId);
        res.status(200).json(result);
    });
    refundPayment = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { reason, notes } = req.body;
        const result = await this.paymentService.refundPayment(id, reason, notes);
        res.status(200).json(result);
    });
    getInvoices = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const query = req.query;
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 10;
        const filters = {
            clientId: query.clientId,
            dateFrom: query.dateFrom,
            dateTo: query.dateTo,
            invoiceNumber: query.invoiceNumber,
        };
        const result = await this.paymentService.getAllInvoices(page, limit, filters);
        res.status(200).json(result);
    });
    getInvoiceById = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.paymentService.getInvoiceById(id);
        res.status(200).json(result);
    });
    createInvoice = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const invoiceData = req.body;
        const result = await this.paymentService.createInvoice({
            appointmentId: invoiceData.appointmentId,
            clientId: invoiceData.clientId,
            invoiceNumber: invoiceData.invoiceNumber,
            notes: invoiceData.notes,
        });
        res.status(201).json(result);
    });
    generateInvoicePDF = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.paymentService.generateInvoicePDF(id);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="invoice-${id}.pdf"`);
        res.status(200).json(result);
    });
    getStats = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const result = await this.paymentService.getPaymentStats(dateFrom, dateTo);
        res.status(200).json(result);
    });
    getByClient = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { clientId } = req.params;
        const result = await this.paymentService.getPaymentsByClient(clientId);
        res.status(200).json(result);
    });
    getDailySales = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { date } = req.query;
        const result = await this.paymentService.getDailySales(date);
        res.status(200).json(result);
    });
    getByMethod = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { method } = req.params;
        if (!Object.values(client_1.PaymentMethod).includes(method)) {
            throw new error_middleware_1.AppError('Invalid payment method', 400, 'INVALID_PAYMENT_METHOD');
        }
        const result = await this.paymentService.getAllPayments(1, 100, {
            method: method,
        });
        res.status(200).json(result);
    });
    getByStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { status } = req.params;
        if (!Object.values(client_1.PaymentStatus).includes(status)) {
            throw new error_middleware_1.AppError('Invalid payment status', 400, 'INVALID_PAYMENT_STATUS');
        }
        const result = await this.paymentService.getAllPayments(1, 100, {
            status: status,
        });
        res.status(200).json(result);
    });
    getPending = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.paymentService.getAllPayments(1, 100, {
            status: client_1.PaymentStatus.PENDING,
        });
        res.status(200).json(result);
    });
    getCompleted = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.paymentService.getAllPayments(1, 100, {
            status: client_1.PaymentStatus.COMPLETED,
        });
        res.status(200).json(result);
    });
    getRefunded = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.paymentService.getAllPayments(1, 100, {
            status: client_1.PaymentStatus.REFUNDED,
        });
        res.status(200).json(result);
    });
    getFailed = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.paymentService.getAllPayments(1, 100, {
            status: client_1.PaymentStatus.FAILED,
        });
        res.status(200).json(result);
    });
    getByDateRange = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        if (!dateFrom || !dateTo) {
            throw new error_middleware_1.AppError('Both dateFrom and dateTo are required', 400, 'DATE_RANGE_REQUIRED');
        }
        const result = await this.paymentService.getAllPayments(1, 100, {
            dateFrom: dateFrom,
            dateTo: dateTo,
        });
        res.status(200).json(result);
    });
    getByAmountRange = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { min, max } = req.query;
        const filters = {
            minAmount: min ? parseFloat(min) : undefined,
            maxAmount: max ? parseFloat(max) : undefined,
        };
        const result = await this.paymentService.getAllPayments(1, 100, filters);
        res.status(200).json(result);
    });
    search = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { q, status, method } = req.query;
        if (!q || typeof q !== 'string') {
            throw new error_middleware_1.AppError('Search query is required', 400, 'SEARCH_QUERY_REQUIRED');
        }
        const result = {
            success: true,
            data: [],
            message: 'Búsqueda de pagos completada',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getSummary = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const statsResult = await this.paymentService.getPaymentStats(dateFrom, dateTo);
        if (!statsResult.success || !statsResult.data) {
            throw new error_middleware_1.AppError('Error retrieving payment statistics', 500, 'STATS_ERROR');
        }
        const summary = {
            totalPayments: statsResult.data.totalPayments,
            totalRevenue: statsResult.data.totalRevenue,
            averagePayment: statsResult.data.averagePayment,
            completedPayments: statsResult.data.statusBreakdown.find((s) => s.status === 'completed')?.count || 0,
            pendingPayments: statsResult.data.statusBreakdown.find((s) => s.status === 'pending')?.count || 0,
            failedPayments: statsResult.data.statusBreakdown.find((s) => s.status === 'failed')?.count || 0,
        };
        const result = {
            success: true,
            data: summary,
            message: 'Resumen de pagos obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    exportPayments = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { format = 'json', dateFrom, dateTo } = req.query;
        const result = await this.paymentService.getAllPayments(1, 1000, {
            dateFrom: dateFrom,
            dateTo: dateTo,
        });
        if (!result.success || !result.data) {
            throw new error_middleware_1.AppError('Error retrieving payments data', 500, 'EXPORT_ERROR');
        }
        const exportData = {
            format,
            payments: result.data,
            exportedAt: new Date().toISOString(),
            totalPayments: result.data.length,
            filters: {
                dateFrom: dateFrom,
                dateTo: dateTo,
            },
        };
        res.status(200).json({
            success: true,
            data: exportData,
            message: 'Datos de pagos exportados exitosamente',
            timestamp: new Date().toISOString(),
        });
    });
    getRevenueByMethod = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const statsResult = await this.paymentService.getPaymentStats(dateFrom, dateTo);
        if (!statsResult.success || !statsResult.data) {
            throw new error_middleware_1.AppError('Error retrieving payment statistics', 500, 'STATS_ERROR');
        }
        const methodRevenue = statsResult.data.methodBreakdown.map((method) => ({
            method: method.method,
            revenue: method.totalAmount,
            count: method.count,
            percentage: ((method.totalAmount / statsResult.data.totalRevenue) * 100).toFixed(2),
        }));
        const result = {
            success: true,
            data: methodRevenue,
            message: 'Ingresos por método de pago obtenidos exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getRevenueByDate = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        if (!dateFrom || !dateTo) {
            throw new error_middleware_1.AppError('Both dateFrom and dateTo are required', 400, 'DATE_RANGE_REQUIRED');
        }
        const result = await this.paymentService.getAllPayments(1, 1000, {
            dateFrom: dateFrom,
            dateTo: dateTo,
            status: client_1.PaymentStatus.COMPLETED,
        });
        if (!result.success || !result.data) {
            throw new error_middleware_1.AppError('Error retrieving payments data', 500, 'REVENUE_ERROR');
        }
        const revenueByDate = {};
        result.data.forEach((payment) => {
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
        const responseResult = {
            success: true,
            data: revenueData,
            message: 'Ingresos por fecha obtenidos exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(responseResult);
    });
    getTopClients = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { limit = 10 } = req.query;
        const result = {
            success: true,
            data: [],
            message: 'Top clientes obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getPaymentMethodsUsage = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const statsResult = await this.paymentService.getPaymentStats(dateFrom, dateTo);
        if (!statsResult.success || !statsResult.data) {
            throw new error_middleware_1.AppError('Error retrieving payment statistics', 500, 'STATS_ERROR');
        }
        const methodUsage = statsResult.data.methodBreakdown.map((method) => ({
            method: method.method,
            count: method.count,
            totalAmount: method.totalAmount,
            percentage: ((method.count / statsResult.data.totalPayments) * 100).toFixed(2),
        }));
        const result = {
            success: true,
            data: methodUsage,
            message: 'Uso de métodos de pago obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getMonthlyRevenue = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { year, month } = req.query;
        if (!year || !month) {
            throw new error_middleware_1.AppError('Year and month are required', 400, 'YEAR_MONTH_REQUIRED');
        }
        const safeStringValue = (value) => {
            if (value === null || value === undefined)
                return null;
            if (typeof value === 'string')
                return value.trim();
            if (Array.isArray(value) && value.length > 0)
                return String(value[0]).trim();
            return String(value).trim();
        };
        const yearStr = safeStringValue(year);
        const monthStr = safeStringValue(month);
        if (!yearStr || !monthStr) {
            throw new error_middleware_1.AppError('Year and month are required', 400, 'YEAR_MONTH_REQUIRED');
        }
        const yearNum = parseInt(yearStr);
        if (isNaN(yearNum) || yearNum < 1900 || yearNum > 2100) {
            throw new error_middleware_1.AppError('Year must be a valid number between 1900 and 2100', 400, 'INVALID_YEAR');
        }
        const monthNum = parseInt(monthStr);
        if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
            throw new error_middleware_1.AppError('Month must be a valid number between 1 and 12', 400, 'INVALID_MONTH');
        }
        const startDate = `${yearNum}-${monthNum.toString().padStart(2, '0')}-01`;
        const endDateObj = new Date(yearNum, monthNum, 0);
        if (isNaN(endDateObj.getTime())) {
            throw new error_middleware_1.AppError('Invalid date calculation', 400, 'INVALID_DATE');
        }
        const endDate = endDateObj.toISOString().split('T')[0];
        const result = await this.paymentService.getAllPayments(1, 1000, {
            dateFrom: startDate,
            dateTo: endDate,
            status: client_1.PaymentStatus.COMPLETED,
        });
        if (!result.success || !result.data) {
            throw new error_middleware_1.AppError('Error retrieving monthly payments', 500, 'MONTHLY_ERROR');
        }
        const totalRevenue = result.data.reduce((sum, payment) => sum + Number(payment.amount), 0);
        const paymentCount = result.data.length;
        const responseResult = {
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
    getCashFlow = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        if (!dateFrom || !dateTo) {
            throw new error_middleware_1.AppError('Both dateFrom and dateTo are required', 400, 'DATE_RANGE_REQUIRED');
        }
        const result = await this.paymentService.getAllPayments(1, 1000, {
            dateFrom: dateFrom,
            dateTo: dateTo,
        });
        if (!result.success || !result.data) {
            throw new error_middleware_1.AppError('Error retrieving cash flow data', 500, 'CASH_FLOW_ERROR');
        }
        const cashFlow = {
            period: {
                from: dateFrom,
                to: dateTo,
            },
            summary: {
                totalIncome: result.data
                    .filter((p) => p.status === 'completed')
                    .reduce((sum, p) => sum + Number(p.amount), 0),
                totalRefunds: result.data
                    .filter((p) => p.status === 'refunded')
                    .reduce((sum, p) => sum + Number(p.amount), 0),
                netIncome: 0,
            },
            payments: result.data,
        };
        cashFlow.summary.netIncome = cashFlow.summary.totalIncome - cashFlow.summary.totalRefunds;
        const responseResult = {
            success: true,
            data: cashFlow,
            message: 'Reporte de flujo de caja obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(responseResult);
    });
}
exports.PaymentController = PaymentController;
//# sourceMappingURL=payments.controller.js.map