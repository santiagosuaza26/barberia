"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const database_config_1 = require("@/config/database.config");
const client_1 = require("@prisma/client");
const error_middleware_1 = require("@/middleware/error.middleware");
class PaymentService {
    async getAllPayments(page = 1, limit = 10, filters = {}) {
        try {
            const skip = (page - 1) * limit;
            const where = {};
            if (filters.status) {
                where.status = filters.status;
            }
            if (filters.method) {
                where.method = filters.method;
            }
            if (filters.dateFrom || filters.dateTo) {
                where.createdAt = {};
                if (filters.dateFrom) {
                    where.createdAt.gte = new Date(filters.dateFrom);
                }
                if (filters.dateTo) {
                    where.createdAt.lte = new Date(filters.dateTo);
                }
            }
            if (filters.clientId) {
                where.clientId = filters.clientId;
            }
            if (filters.minAmount !== undefined || filters.maxAmount !== undefined) {
                where.amount = {};
                if (filters.minAmount !== undefined) {
                    where.amount.gte = filters.minAmount;
                }
                if (filters.maxAmount !== undefined) {
                    where.amount.lte = filters.maxAmount;
                }
            }
            const total = await database_config_1.prisma.payment.count({ where });
            const payments = await database_config_1.prisma.payment.findMany({
                where,
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            });
            return {
                success: true,
                data: payments,
                message: 'Pagos obtenidos exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving payments', 500, 'PAYMENT_RETRIEVAL_ERROR');
        }
    }
    async getPaymentById(id) {
        try {
            const payment = await database_config_1.prisma.payment.findUnique({
                where: { id },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
            });
            if (!payment) {
                throw new error_middleware_1.AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
            }
            return {
                success: true,
                data: payment,
                message: 'Pago obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving payment', 500, 'PAYMENT_RETRIEVAL_ERROR');
        }
    }
    async createPayment(paymentData) {
        try {
            const appointment = await database_config_1.prisma.appointment.findUnique({
                where: { id: paymentData.appointmentId },
                select: {
                    id: true,
                    clientId: true,
                    price: true,
                    status: true,
                },
            });
            if (!appointment) {
                throw new error_middleware_1.AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
            }
            const clientId = paymentData.clientId || appointment.clientId;
            const client = await database_config_1.prisma.user.findUnique({
                where: { id: clientId },
                select: { id: true, firstName: true, lastName: true },
            });
            if (!client) {
                throw new error_middleware_1.AppError('Client not found', 404, 'CLIENT_NOT_FOUND');
            }
            if (paymentData.amount !== Number(appointment.price)) {
                throw new error_middleware_1.AppError('Payment amount does not match appointment price', 400, 'AMOUNT_MISMATCH');
            }
            const existingPayment = await database_config_1.prisma.payment.findFirst({
                where: {
                    appointmentId: paymentData.appointmentId,
                    status: client_1.PaymentStatus.COMPLETED,
                },
            });
            if (existingPayment) {
                throw new error_middleware_1.AppError('Appointment is already paid', 409, 'APPOINTMENT_ALREADY_PAID');
            }
            const invoiceNumber = paymentData.invoiceNumber || await this.generateInvoiceNumber();
            const newPayment = await database_config_1.prisma.payment.create({
                data: {
                    appointmentId: paymentData.appointmentId,
                    clientId,
                    amount: paymentData.amount,
                    method: paymentData.method,
                    transactionId: paymentData.transactionId,
                    invoiceNumber,
                    notes: paymentData.notes,
                    status: client_1.PaymentStatus.PENDING,
                },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
            });
            return {
                success: true,
                data: newPayment,
                message: 'Pago creado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error creating payment', 500, 'PAYMENT_CREATION_ERROR');
        }
    }
    async updatePayment(id, updateData) {
        try {
            const existingPayment = await database_config_1.prisma.payment.findUnique({
                where: { id },
                select: { id: true, status: true, amount: true },
            });
            if (!existingPayment) {
                throw new error_middleware_1.AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
            }
            const updatedPayment = await database_config_1.prisma.payment.update({
                where: { id },
                data: {
                    ...updateData,
                    ...(updateData.status === client_1.PaymentStatus.COMPLETED ? { completedAt: new Date() } : {}),
                },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
            });
            return {
                success: true,
                data: updatedPayment,
                message: 'Pago actualizado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error updating payment', 500, 'PAYMENT_UPDATE_ERROR');
        }
    }
    async processPayment(id, transactionId) {
        try {
            const payment = await database_config_1.prisma.payment.findUnique({
                where: { id },
                select: { id: true, status: true, appointmentId: true },
            });
            if (!payment) {
                throw new error_middleware_1.AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
            }
            if (payment.status === client_1.PaymentStatus.COMPLETED) {
                throw new error_middleware_1.AppError('Payment is already completed', 400, 'PAYMENT_ALREADY_COMPLETED');
            }
            const updatedPayment = await database_config_1.prisma.payment.update({
                where: { id },
                data: {
                    status: client_1.PaymentStatus.COMPLETED,
                    completedAt: new Date(),
                    transactionId: transactionId || undefined,
                },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
            });
            return {
                success: true,
                data: updatedPayment,
                message: 'Pago procesado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error processing payment', 500, 'PAYMENT_PROCESSING_ERROR');
        }
    }
    async refundPayment(id, reason, notes) {
        try {
            const payment = await database_config_1.prisma.payment.findUnique({
                where: { id },
                select: { id: true, status: true, amount: true, appointmentId: true },
            });
            if (!payment) {
                throw new error_middleware_1.AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
            }
            if (payment.status !== client_1.PaymentStatus.COMPLETED) {
                throw new error_middleware_1.AppError('Only completed payments can be refunded', 400, 'INVALID_PAYMENT_STATUS');
            }
            const refundedPayment = await database_config_1.prisma.payment.update({
                where: { id },
                data: {
                    status: client_1.PaymentStatus.REFUNDED,
                    notes: `REFUND: ${reason}${notes ? ` - ${notes}` : ''}`,
                },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
            });
            return {
                success: true,
                data: refundedPayment,
                message: 'Pago reembolsado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error refunding payment', 500, 'PAYMENT_REFUND_ERROR');
        }
    }
    async getAllInvoices(page = 1, limit = 10, filters = {}) {
        try {
            const skip = (page - 1) * limit;
            const where = {};
            if (filters.clientId) {
                where.clientId = filters.clientId;
            }
            if (filters.dateFrom || filters.dateTo) {
                where.createdAt = {};
                if (filters.dateFrom) {
                    where.createdAt.gte = new Date(filters.dateFrom);
                }
                if (filters.dateTo) {
                    where.createdAt.lte = new Date(filters.dateTo);
                }
            }
            if (filters.invoiceNumber) {
                where.invoiceNumber = { contains: filters.invoiceNumber };
            }
            const total = await database_config_1.prisma.payment.count({ where });
            const invoices = await database_config_1.prisma.payment.findMany({
                where: {
                    ...where,
                    invoiceNumber: { not: null },
                },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                    duration: true,
                                    price: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                            document: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            });
            return {
                success: true,
                data: invoices,
                message: 'Facturas obtenidas exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving invoices', 500, 'INVOICE_RETRIEVAL_ERROR');
        }
    }
    async getInvoiceById(id) {
        try {
            const invoice = await database_config_1.prisma.payment.findUnique({
                where: { id },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                    duration: true,
                                    price: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                            document: true,
                        },
                    },
                },
            });
            if (!invoice) {
                throw new error_middleware_1.AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
            }
            return {
                success: true,
                data: invoice,
                message: 'Factura obtenida exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving invoice', 500, 'INVOICE_RETRIEVAL_ERROR');
        }
    }
    async createInvoice(invoiceData) {
        try {
            const appointment = await database_config_1.prisma.appointment.findUnique({
                where: { id: invoiceData.appointmentId },
                select: {
                    id: true,
                    clientId: true,
                    price: true,
                    status: true,
                },
            });
            if (!appointment) {
                throw new error_middleware_1.AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
            }
            const clientId = invoiceData.clientId || appointment.clientId;
            const invoiceNumber = invoiceData.invoiceNumber || await this.generateInvoiceNumber();
            const invoice = await database_config_1.prisma.payment.create({
                data: {
                    appointmentId: invoiceData.appointmentId,
                    clientId,
                    amount: appointment.price,
                    method: client_1.PaymentMethod.EFECTIVO,
                    invoiceNumber,
                    notes: invoiceData.notes,
                    status: client_1.PaymentStatus.PENDING,
                },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                    duration: true,
                                    price: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                            document: true,
                        },
                    },
                },
            });
            return {
                success: true,
                data: invoice,
                message: 'Factura creada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error creating invoice', 500, 'INVOICE_CREATION_ERROR');
        }
    }
    async generateInvoicePDF(id) {
        try {
            const invoiceResult = await this.getInvoiceById(id);
            if (!invoiceResult.success || !invoiceResult.data) {
                throw new error_middleware_1.AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
            }
            const pdfData = {
                invoice: invoiceResult.data,
                generatedAt: new Date().toISOString(),
                format: 'pdf',
            };
            return {
                success: true,
                data: pdfData,
                message: 'PDF de factura generado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error generating invoice PDF', 500, 'PDF_GENERATION_ERROR');
        }
    }
    async getPaymentStats(dateFrom, dateTo) {
        try {
            const where = dateFrom || dateTo ? {
                createdAt: {},
                ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                ...(dateTo ? { lte: new Date(dateTo) } : {}),
            } : {};
            const stats = await database_config_1.prisma.payment.aggregate({
                where,
                _count: { id: true },
                _sum: { amount: true },
                _avg: { amount: true },
            });
            const methodStats = await database_config_1.prisma.payment.groupBy({
                by: ['method'],
                where,
                _count: { id: true },
                _sum: { amount: true },
            });
            const statusStats = await database_config_1.prisma.payment.groupBy({
                by: ['status'],
                where,
                _count: { id: true },
                _sum: { amount: true },
            });
            return {
                success: true,
                data: {
                    totalPayments: stats._count.id,
                    totalRevenue: stats._sum.amount || 0,
                    averagePayment: stats._avg.amount || 0,
                    methodBreakdown: methodStats.map(stat => ({
                        method: stat.method,
                        count: stat._count.id,
                        totalAmount: stat._sum.amount || 0,
                    })),
                    statusBreakdown: statusStats.map(stat => ({
                        status: stat.status,
                        count: stat._count.id,
                        totalAmount: stat._sum.amount || 0,
                    })),
                },
                message: 'Estadísticas de pagos obtenidas exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving payment statistics', 500, 'PAYMENT_STATS_ERROR');
        }
    }
    async generateInvoiceNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const count = await database_config_1.prisma.payment.count({
            where: {
                invoiceNumber: {
                    startsWith: `INV-${year}${month}`,
                },
            },
        });
        const sequence = String(count + 1).padStart(4, '0');
        return `INV-${year}${month}${sequence}`;
    }
    async getPaymentsByClient(clientId) {
        try {
            const payments = await database_config_1.prisma.payment.findMany({
                where: { clientId },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            });
            return {
                success: true,
                data: payments,
                message: 'Pagos del cliente obtenidos exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving client payments', 500, 'CLIENT_PAYMENTS_ERROR');
        }
    }
    async getDailySales(date) {
        try {
            const targetDate = date ? new Date(date) : new Date();
            const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
            const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() + 1);
            const payments = await database_config_1.prisma.payment.findMany({
                where: {
                    status: client_1.PaymentStatus.COMPLETED,
                    completedAt: {
                        gte: startOfDay,
                        lt: endOfDay,
                    },
                },
                include: {
                    appointment: {
                        select: {
                            id: true,
                            appointmentDate: true,
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    category: true,
                                },
                            },
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                },
                orderBy: { completedAt: 'asc' },
            });
            const total = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
            return {
                success: true,
                data: {
                    date: startOfDay.toISOString().split('T')[0],
                    payments,
                    total,
                    count: payments.length,
                },
                message: 'Reporte de ventas diario obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving daily sales', 500, 'DAILY_SALES_ERROR');
        }
    }
}
exports.PaymentService = PaymentService;
//# sourceMappingURL=payment.service.js.map