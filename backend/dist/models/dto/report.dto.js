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
exports.PerformanceReportDto = exports.BusinessMetricsDto = exports.AnalyticsFiltersDto = exports.ReportParamsDto = exports.GenerateReportDto = exports.ClientsReportDto = exports.InventoryReportDto = exports.BarbersReportDto = exports.RevenueReportDto = exports.AppointmentsReportDto = exports.DashboardReportDto = exports.GroupByPeriod = exports.ReportFormat = exports.ReportType = void 0;
const class_validator_1 = require("class-validator");
var ReportType;
(function (ReportType) {
    ReportType["DASHBOARD"] = "dashboard";
    ReportType["APPOINTMENTS"] = "appointments";
    ReportType["REVENUE"] = "revenue";
    ReportType["BARBERS"] = "barbers";
    ReportType["INVENTORY"] = "inventory";
    ReportType["CLIENTS"] = "clients";
    ReportType["PAYMENTS"] = "payments";
    ReportType["SERVICES"] = "services";
})(ReportType || (exports.ReportType = ReportType = {}));
var ReportFormat;
(function (ReportFormat) {
    ReportFormat["JSON"] = "json";
    ReportFormat["PDF"] = "pdf";
    ReportFormat["EXCEL"] = "excel";
    ReportFormat["CSV"] = "csv";
})(ReportFormat || (exports.ReportFormat = ReportFormat = {}));
var GroupByPeriod;
(function (GroupByPeriod) {
    GroupByPeriod["DAY"] = "day";
    GroupByPeriod["WEEK"] = "week";
    GroupByPeriod["MONTH"] = "month";
    GroupByPeriod["YEAR"] = "year";
})(GroupByPeriod || (exports.GroupByPeriod = GroupByPeriod = {}));
class DashboardReportDto {
    dateFrom;
    dateTo;
}
exports.DashboardReportDto = DashboardReportDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], DashboardReportDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], DashboardReportDto.prototype, "dateTo", void 0);
class AppointmentsReportDto {
    dateFrom;
    dateTo;
    barberId;
    status;
    groupBy;
}
exports.AppointmentsReportDto = AppointmentsReportDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], AppointmentsReportDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], AppointmentsReportDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del barbero debe ser un UUID válido' }),
    __metadata("design:type", String)
], AppointmentsReportDto.prototype, "barberId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El estado debe ser texto' }),
    __metadata("design:type", String)
], AppointmentsReportDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(GroupByPeriod, { message: 'El período debe ser válido' }),
    __metadata("design:type", String)
], AppointmentsReportDto.prototype, "groupBy", void 0);
class RevenueReportDto {
    dateFrom;
    dateTo;
    groupBy;
    includeDetails;
}
exports.RevenueReportDto = RevenueReportDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], RevenueReportDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], RevenueReportDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(GroupByPeriod, { message: 'El período debe ser válido' }),
    __metadata("design:type", String)
], RevenueReportDto.prototype, "groupBy", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir detalles debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], RevenueReportDto.prototype, "includeDetails", void 0);
class BarbersReportDto {
    dateFrom;
    dateTo;
    includeMetrics;
}
exports.BarbersReportDto = BarbersReportDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], BarbersReportDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], BarbersReportDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir métricas individuales debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], BarbersReportDto.prototype, "includeMetrics", void 0);
class InventoryReportDto {
    category;
    lowStock;
    activeOnly;
}
exports.InventoryReportDto = InventoryReportDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La categoría debe ser texto' }),
    __metadata("design:type", String)
], InventoryReportDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir productos con stock bajo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], InventoryReportDto.prototype, "lowStock", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir productos activos debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], InventoryReportDto.prototype, "activeOnly", void 0);
class ClientsReportDto {
    dateFrom;
    dateTo;
    activeOnly;
    includeStats;
}
exports.ClientsReportDto = ClientsReportDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], ClientsReportDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], ClientsReportDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir solo clientes activos debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], ClientsReportDto.prototype, "activeOnly", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir estadísticas debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], ClientsReportDto.prototype, "includeStats", void 0);
class GenerateReportDto {
    type;
    dateFrom;
    dateTo;
    format;
    groupBy;
    includeDetails;
    filters;
}
exports.GenerateReportDto = GenerateReportDto;
__decorate([
    (0, class_validator_1.IsEnum)(ReportType, { message: 'El tipo de reporte debe ser válido' }),
    __metadata("design:type", String)
], GenerateReportDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], GenerateReportDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], GenerateReportDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ReportFormat, { message: 'El formato debe ser válido' }),
    __metadata("design:type", String)
], GenerateReportDto.prototype, "format", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(GroupByPeriod, { message: 'El período debe ser válido' }),
    __metadata("design:type", String)
], GenerateReportDto.prototype, "groupBy", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir detalles debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], GenerateReportDto.prototype, "includeDetails", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Los filtros adicionales deben ser texto' }),
    __metadata("design:type", String)
], GenerateReportDto.prototype, "filters", void 0);
class ReportParamsDto {
    dateFrom;
    dateTo;
    format;
}
exports.ReportParamsDto = ReportParamsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], ReportParamsDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], ReportParamsDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ReportFormat, { message: 'El formato debe ser válido' }),
    __metadata("design:type", String)
], ReportParamsDto.prototype, "format", void 0);
class AnalyticsFiltersDto {
    dateFrom;
    dateTo;
    groupBy;
    includeComparison;
}
exports.AnalyticsFiltersDto = AnalyticsFiltersDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], AnalyticsFiltersDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], AnalyticsFiltersDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(GroupByPeriod, { message: 'El período debe ser válido' }),
    __metadata("design:type", String)
], AnalyticsFiltersDto.prototype, "groupBy", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir comparación con período anterior debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], AnalyticsFiltersDto.prototype, "includeComparison", void 0);
class BusinessMetricsDto {
    dateFrom;
    dateTo;
    includeDetails;
}
exports.BusinessMetricsDto = BusinessMetricsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], BusinessMetricsDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], BusinessMetricsDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir métricas detalladas debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], BusinessMetricsDto.prototype, "includeDetails", void 0);
class PerformanceReportDto {
    dateFrom;
    dateTo;
    barberId;
    includeMetrics;
}
exports.PerformanceReportDto = PerformanceReportDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], PerformanceReportDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], PerformanceReportDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del barbero debe ser un UUID válido' }),
    __metadata("design:type", String)
], PerformanceReportDto.prototype, "barberId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir métricas de rendimiento debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], PerformanceReportDto.prototype, "includeMetrics", void 0);
//# sourceMappingURL=report.dto.js.map