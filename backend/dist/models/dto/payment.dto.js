"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentStatsDto = exports.InvoiceFiltersDto = exports.PaymentFiltersDto = exports.RefundPaymentDto = exports.InvoiceQueryDto = exports.InvoiceParamsDto = exports.CreateInvoiceDto = exports.PaymentQueryDto = exports.PaymentParamsDto = exports.UpdatePaymentDto = exports.CreatePaymentDto = exports.PaymentStatus = exports.PaymentMethod = void 0;
const class_validator_1 = require("class-validator");
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["EFECTIVO"] = "efectivo";
    PaymentMethod["TARJETA"] = "tarjeta";
    PaymentMethod["TRANSFERENCIA"] = "transferencia";
    PaymentMethod["QR"] = "qr";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "pending";
    PaymentStatus["COMPLETED"] = "completed";
    PaymentStatus["FAILED"] = "failed";
    PaymentStatus["REFUNDED"] = "refunded";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
class CreatePaymentDto {
    appointmentId;
    clientId;
    amount;
    method;
    transactionId;
    invoiceNumber;
    notes;
}
exports.CreatePaymentDto = CreatePaymentDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID de la cita debe ser un UUID válido' }),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "appointmentId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del cliente debe ser un UUID válido' }),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.Min)(0, { message: 'El monto debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], CreatePaymentDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(PaymentMethod, { message: 'El método de pago debe ser válido' }),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "method", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El ID de transacción debe ser texto' }),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "transactionId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El número de factura debe ser texto' }),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "invoiceNumber", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las notas deben ser texto' }),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "notes", void 0);
class UpdatePaymentDto {
    status;
    transactionId;
    notes;
}
exports.UpdatePaymentDto = UpdatePaymentDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(PaymentStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], UpdatePaymentDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El ID de transacción debe ser texto' }),
    __metadata("design:type", String)
], UpdatePaymentDto.prototype, "transactionId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las notas deben ser texto' }),
    __metadata("design:type", String)
], UpdatePaymentDto.prototype, "notes", void 0);
class PaymentParamsDto {
    id;
}
exports.PaymentParamsDto = PaymentParamsDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del pago debe ser un UUID válido' }),
    __metadata("design:type", String)
], PaymentParamsDto.prototype, "id", void 0);
class PaymentQueryDto {
    status;
    method;
    dateFrom;
    dateTo;
    clientId;
    minAmount;
    maxAmount;
}
exports.PaymentQueryDto = PaymentQueryDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(PaymentStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], PaymentQueryDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(PaymentMethod, { message: 'El método de pago debe ser válido' }),
    __metadata("design:type", String)
], PaymentQueryDto.prototype, "method", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], PaymentQueryDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], PaymentQueryDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del cliente debe ser un UUID válido' }),
    __metadata("design:type", String)
], PaymentQueryDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El monto mínimo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], PaymentQueryDto.prototype, "minAmount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El monto máximo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], PaymentQueryDto.prototype, "maxAmount", void 0);
class CreateInvoiceDto {
    appointmentId;
    clientId;
    invoiceNumber;
    notes;
}
exports.CreateInvoiceDto = CreateInvoiceDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID de la cita debe ser un UUID válido' }),
    __metadata("design:type", String)
], CreateInvoiceDto.prototype, "appointmentId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del cliente debe ser un UUID válido' }),
    __metadata("design:type", String)
], CreateInvoiceDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El número de factura debe ser texto' }),
    __metadata("design:type", String)
], CreateInvoiceDto.prototype, "invoiceNumber", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las notas deben ser texto' }),
    __metadata("design:type", String)
], CreateInvoiceDto.prototype, "notes", void 0);
class InvoiceParamsDto {
    id;
}
exports.InvoiceParamsDto = InvoiceParamsDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID de la factura debe ser un UUID válido' }),
    __metadata("design:type", String)
], InvoiceParamsDto.prototype, "id", void 0);
class InvoiceQueryDto {
    clientId;
    dateFrom;
    dateTo;
    invoiceNumber;
}
exports.InvoiceQueryDto = InvoiceQueryDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del cliente debe ser un UUID válido' }),
    __metadata("design:type", String)
], InvoiceQueryDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], InvoiceQueryDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], InvoiceQueryDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El número de factura debe ser texto' }),
    __metadata("design:type", String)
], InvoiceQueryDto.prototype, "invoiceNumber", void 0);
class RefundPaymentDto {
    reason;
    notes;
}
exports.RefundPaymentDto = RefundPaymentDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'La razón del reembolso es requerida' }),
    (0, class_validator_1.Min)(5, { message: 'La razón debe tener al menos 5 caracteres' }),
    __metadata("design:type", String)
], RefundPaymentDto.prototype, "reason", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las notas del reembolso deben ser texto' }),
    __metadata("design:type", String)
], RefundPaymentDto.prototype, "notes", void 0);
class PaymentFiltersDto {
    status;
    method;
    dateFrom;
    dateTo;
    clientId;
    minAmount;
    maxAmount;
}
exports.PaymentFiltersDto = PaymentFiltersDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(PaymentStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], PaymentFiltersDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(PaymentMethod, { message: 'El método de pago debe ser válido' }),
    __metadata("design:type", String)
], PaymentFiltersDto.prototype, "method", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], PaymentFiltersDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], PaymentFiltersDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del cliente debe ser un UUID válido' }),
    __metadata("design:type", String)
], PaymentFiltersDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El monto mínimo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], PaymentFiltersDto.prototype, "minAmount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El monto máximo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], PaymentFiltersDto.prototype, "maxAmount", void 0);
class InvoiceFiltersDto {
    clientId;
    dateFrom;
    dateTo;
    invoiceNumber;
}
exports.InvoiceFiltersDto = InvoiceFiltersDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del cliente debe ser un UUID válido' }),
    __metadata("design:type", String)
], InvoiceFiltersDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], InvoiceFiltersDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], InvoiceFiltersDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El número de factura debe ser texto' }),
    __metadata("design:type", String)
], InvoiceFiltersDto.prototype, "invoiceNumber", void 0);
class PaymentStatsDto {
    method;
    status;
    dateFrom;
    dateTo;
}
exports.PaymentStatsDto = PaymentStatsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(PaymentMethod, { message: 'El método de pago debe ser válido' }),
    __metadata("design:type", String)
], PaymentStatsDto.prototype, "method", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(PaymentStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], PaymentStatsDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], PaymentStatsDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], PaymentStatsDto.prototype, "dateTo", void 0);
//# sourceMappingURL=payment.dto.js.map