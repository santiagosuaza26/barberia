/**
 * Payment Service
 * Handles payment and billing business logic
 */

import { prisma } from '@/config/database.config';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { AppError } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';

export interface PaymentFilters {
  status?: PaymentStatus;
  method?: PaymentMethod;
  dateFrom?: string;
  dateTo?: string;
  clientId?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface CreatePaymentData {
  appointmentId: string;
  clientId?: string;
  amount: number;
  method: PaymentMethod;
  transactionId?: string;
  invoiceNumber?: string;
  notes?: string;
}

export interface UpdatePaymentData {
  status?: PaymentStatus;
  transactionId?: string;
  notes?: string;
}

export interface CreateInvoiceData {
  appointmentId: string;
  clientId?: string;
  invoiceNumber?: string;
  notes?: string;
}

export class PaymentService {
  /**
   * Get all payments with filters
   */
  public async getAllPayments(
    page: number = 1,
    limit: number = 10,
    filters: PaymentFilters = {}
  ): Promise<ApiResponse<any[]>> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};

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

      // Get total count
      const total = await prisma.payment.count({ where });

      // Get payments
      const payments = await prisma.payment.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving payments', 500, 'PAYMENT_RETRIEVAL_ERROR');
    }
  }

  /**
   * Get payment by ID
   */
  public async getPaymentById(id: string): Promise<ApiResponse<any>> {
    try {
      const payment = await prisma.payment.findUnique({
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
        throw new AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
      }

      return {
        success: true,
        data: payment,
        message: 'Pago obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving payment', 500, 'PAYMENT_RETRIEVAL_ERROR');
    }
  }

  /**
   * Create new payment
   */
  public async createPayment(paymentData: CreatePaymentData): Promise<ApiResponse<any>> {
    try {
      // Validate appointment exists
      const appointment = await prisma.appointment.findUnique({
        where: { id: paymentData.appointmentId },
        select: {
          id: true,
          clientId: true,
          price: true,
          status: true,
        },
      });

      if (!appointment) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }

      // Use appointment's client if not provided
      const clientId = paymentData.clientId || appointment.clientId;

      // Validate client exists
      const client = await prisma.user.findUnique({
        where: { id: clientId },
        select: { id: true, firstName: true, lastName: true },
      });

      if (!client) {
        throw new AppError('Client not found', 404, 'CLIENT_NOT_FOUND');
      }

      // Check if payment amount matches appointment price
      if (paymentData.amount !== Number(appointment.price)) {
        throw new AppError(
          'Payment amount does not match appointment price',
          400,
          'AMOUNT_MISMATCH'
        );
      }

      // Check if appointment is already paid
      const existingPayment = await prisma.payment.findFirst({
        where: {
          appointmentId: paymentData.appointmentId,
          status: PaymentStatus.COMPLETED,
        },
      });

      if (existingPayment) {
        throw new AppError('Appointment is already paid', 409, 'APPOINTMENT_ALREADY_PAID');
      }

      // Generate invoice number if not provided
      const invoiceNumber = paymentData.invoiceNumber || await this.generateInvoiceNumber();

      // Create payment
      const newPayment = await prisma.payment.create({
        data: {
          appointmentId: paymentData.appointmentId,
          clientId,
          amount: paymentData.amount,
          method: paymentData.method,
          transactionId: paymentData.transactionId,
          invoiceNumber,
          notes: paymentData.notes,
          status: PaymentStatus.PENDING,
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error creating payment', 500, 'PAYMENT_CREATION_ERROR');
    }
  }

  /**
   * Update payment
   */
  public async updatePayment(id: string, updateData: UpdatePaymentData): Promise<ApiResponse<any>> {
    try {
      // Check if payment exists
      const existingPayment = await prisma.payment.findUnique({
        where: { id },
        select: { id: true, status: true, amount: true },
      });

      if (!existingPayment) {
        throw new AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
      }

      // Update payment
      const updatedPayment = await prisma.payment.update({
        where: { id },
        data: {
          ...updateData,
          ...(updateData.status === PaymentStatus.COMPLETED ? { completedAt: new Date() } : {}),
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error updating payment', 500, 'PAYMENT_UPDATE_ERROR');
    }
  }

  /**
   * Process payment (mark as completed)
   */
  public async processPayment(id: string, transactionId?: string): Promise<ApiResponse<any>> {
    try {
      // Check if payment exists
      const payment = await prisma.payment.findUnique({
        where: { id },
        select: { id: true, status: true, appointmentId: true },
      });

      if (!payment) {
        throw new AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
      }

      if (payment.status === PaymentStatus.COMPLETED) {
        throw new AppError('Payment is already completed', 400, 'PAYMENT_ALREADY_COMPLETED');
      }

      // Update payment status
      const updatedPayment = await prisma.payment.update({
        where: { id },
        data: {
          status: PaymentStatus.COMPLETED,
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error processing payment', 500, 'PAYMENT_PROCESSING_ERROR');
    }
  }

  /**
   * Refund payment
   */
  public async refundPayment(id: string, reason: string, notes?: string): Promise<ApiResponse<any>> {
    try {
      // Check if payment exists
      const payment = await prisma.payment.findUnique({
        where: { id },
        select: { id: true, status: true, amount: true, appointmentId: true },
      });

      if (!payment) {
        throw new AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
      }

      if (payment.status !== PaymentStatus.COMPLETED) {
        throw new AppError('Only completed payments can be refunded', 400, 'INVALID_PAYMENT_STATUS');
      }

      // Update payment status
      const refundedPayment = await prisma.payment.update({
        where: { id },
        data: {
          status: PaymentStatus.REFUNDED,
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error refunding payment', 500, 'PAYMENT_REFUND_ERROR');
    }
  }

  /**
   * Get all invoices
   */
  public async getAllInvoices(
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<ApiResponse<any[]>> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};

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

      // Get total count
      const total = await prisma.payment.count({ where });

      // Get invoices (payments with invoice numbers)
      const invoices = await prisma.payment.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving invoices', 500, 'INVOICE_RETRIEVAL_ERROR');
    }
  }

  /**
   * Get invoice by ID
   */
  public async getInvoiceById(id: string): Promise<ApiResponse<any>> {
    try {
      const invoice = await prisma.payment.findUnique({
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
        throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
      }

      return {
        success: true,
        data: invoice,
        message: 'Factura obtenida exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving invoice', 500, 'INVOICE_RETRIEVAL_ERROR');
    }
  }

  /**
   * Create invoice
   */
  public async createInvoice(invoiceData: CreateInvoiceData): Promise<ApiResponse<any>> {
    try {
      // Validate appointment exists
      const appointment = await prisma.appointment.findUnique({
        where: { id: invoiceData.appointmentId },
        select: {
          id: true,
          clientId: true,
          price: true,
          status: true,
        },
      });

      if (!appointment) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }

      // Use appointment's client if not provided
      const clientId = invoiceData.clientId || appointment.clientId;

      // Generate invoice number if not provided
      const invoiceNumber = invoiceData.invoiceNumber || await this.generateInvoiceNumber();

      // Create invoice (payment record)
      const invoice = await prisma.payment.create({
        data: {
          appointmentId: invoiceData.appointmentId,
          clientId,
          amount: appointment.price,
          method: PaymentMethod.EFECTIVO, // Default method for invoices
          invoiceNumber,
          notes: invoiceData.notes,
          status: PaymentStatus.PENDING,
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error creating invoice', 500, 'INVOICE_CREATION_ERROR');
    }
  }

  /**
   * Generate invoice PDF (placeholder)
   */
  public async generateInvoicePDF(id: string): Promise<ApiResponse<any>> {
    try {
      // Get invoice data
      const invoiceResult = await this.getInvoiceById(id);
      if (!invoiceResult.success || !invoiceResult.data) {
        throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
      }

      // In a real application, you would generate a PDF here
      // For now, return the invoice data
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error generating invoice PDF', 500, 'PDF_GENERATION_ERROR');
    }
  }

  /**
   * Get payment statistics
   */
  public async getPaymentStats(dateFrom?: string, dateTo?: string): Promise<ApiResponse<any>> {
    try {
      const where = dateFrom || dateTo ? {
        createdAt: {},
        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
        ...(dateTo ? { lte: new Date(dateTo) } : {}),
      } : {};

      const stats = await prisma.payment.aggregate({
        where,
        _count: { id: true },
        _sum: { amount: true },
        _avg: { amount: true },
      });

      const methodStats = await prisma.payment.groupBy({
        by: ['method'],
        where,
        _count: { id: true },
        _sum: { amount: true },
      });

      const statusStats = await prisma.payment.groupBy({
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
    } catch (error) {
      throw new AppError('Error retrieving payment statistics', 500, 'PAYMENT_STATS_ERROR');
    }
  }

  /**
   * Generate unique invoice number
   */
  private async generateInvoiceNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    // Get count of invoices for this month
    const count = await prisma.payment.count({
      where: {
        invoiceNumber: {
          startsWith: `INV-${year}${month}`,
        },
      },
    });

    const sequence = String(count + 1).padStart(4, '0');

    return `INV-${year}${month}${sequence}`;
  }

  /**
   * Get payments by client
   */
  public async getPaymentsByClient(clientId: string): Promise<ApiResponse<any[]>> {
    try {
      const payments = await prisma.payment.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving client payments', 500, 'CLIENT_PAYMENTS_ERROR');
    }
  }

  /**
   * Get daily sales report
   */
  public async getDailySales(date?: string): Promise<ApiResponse<any>> {
    try {
      const targetDate = date ? new Date(date) : new Date();
      const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
      const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() + 1);

      const payments = await prisma.payment.findMany({
        where: {
          status: PaymentStatus.COMPLETED,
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
    } catch (error) {
      throw new AppError('Error retrieving daily sales', 500, 'DAILY_SALES_ERROR');
    }
  }
}