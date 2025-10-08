import { PaymentMethod, PaymentStatus } from '@prisma/client';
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
export declare class PaymentService {
    getAllPayments(page?: number, limit?: number, filters?: PaymentFilters): Promise<ApiResponse<any[]>>;
    getPaymentById(id: string): Promise<ApiResponse<any>>;
    createPayment(paymentData: CreatePaymentData): Promise<ApiResponse<any>>;
    updatePayment(id: string, updateData: UpdatePaymentData): Promise<ApiResponse<any>>;
    processPayment(id: string, transactionId?: string): Promise<ApiResponse<any>>;
    refundPayment(id: string, reason: string, notes?: string): Promise<ApiResponse<any>>;
    getAllInvoices(page?: number, limit?: number, filters?: any): Promise<ApiResponse<any[]>>;
    getInvoiceById(id: string): Promise<ApiResponse<any>>;
    createInvoice(invoiceData: CreateInvoiceData): Promise<ApiResponse<any>>;
    generateInvoicePDF(id: string): Promise<ApiResponse<any>>;
    getPaymentStats(dateFrom?: string, dateTo?: string): Promise<ApiResponse<any>>;
    private generateInvoiceNumber;
    getPaymentsByClient(clientId: string): Promise<ApiResponse<any[]>>;
    getDailySales(date?: string): Promise<ApiResponse<any>>;
}
//# sourceMappingURL=payment.service.d.ts.map