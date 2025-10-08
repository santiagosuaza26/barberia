export declare enum PaymentMethod {
    EFECTIVO = "efectivo",
    TARJETA = "tarjeta",
    TRANSFERENCIA = "transferencia",
    QR = "qr"
}
export declare enum PaymentStatus {
    PENDING = "pending",
    COMPLETED = "completed",
    FAILED = "failed",
    REFUNDED = "refunded"
}
export declare class CreatePaymentDto {
    appointmentId: string;
    clientId?: string;
    amount: number;
    method: PaymentMethod;
    transactionId?: string;
    invoiceNumber?: string;
    notes?: string;
}
export declare class UpdatePaymentDto {
    status?: PaymentStatus;
    transactionId?: string;
    notes?: string;
}
export declare class PaymentParamsDto {
    id: string;
}
export declare class PaymentQueryDto {
    status?: PaymentStatus;
    method?: PaymentMethod;
    dateFrom?: string;
    dateTo?: string;
    clientId?: string;
    minAmount?: number;
    maxAmount?: number;
}
export declare class CreateInvoiceDto {
    appointmentId: string;
    clientId?: string;
    invoiceNumber?: string;
    notes?: string;
}
export declare class InvoiceParamsDto {
    id: string;
}
export declare class InvoiceQueryDto {
    clientId?: string;
    dateFrom?: string;
    dateTo?: string;
    invoiceNumber?: string;
}
export declare class RefundPaymentDto {
    reason: string;
    notes?: string;
}
export declare class PaymentFiltersDto {
    status?: PaymentStatus;
    method?: PaymentMethod;
    dateFrom?: string;
    dateTo?: string;
    clientId?: string;
    minAmount?: number;
    maxAmount?: number;
}
export declare class InvoiceFiltersDto {
    clientId?: string;
    dateFrom?: string;
    dateTo?: string;
    invoiceNumber?: string;
}
export declare class PaymentStatsDto {
    method?: PaymentMethod;
    status?: PaymentStatus;
    dateFrom?: string;
    dateTo?: string;
}
//# sourceMappingURL=payment.dto.d.ts.map