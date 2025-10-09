export declare enum ReportType {
    DASHBOARD = "dashboard",
    APPOINTMENTS = "appointments",
    REVENUE = "revenue",
    BARBERS = "barbers",
    INVENTORY = "inventory",
    CLIENTS = "clients",
    PAYMENTS = "payments",
    SERVICES = "services"
}
export declare enum ReportFormat {
    JSON = "json",
    PDF = "pdf",
    EXCEL = "excel",
    CSV = "csv"
}
export declare enum GroupByPeriod {
    DAY = "day",
    WEEK = "week",
    MONTH = "month",
    YEAR = "year"
}
export declare class DashboardReportDto {
    dateFrom?: string;
    dateTo?: string;
}
export declare class AppointmentsReportDto {
    dateFrom?: string;
    dateTo?: string;
    barberId?: string;
    status?: string;
    groupBy?: GroupByPeriod;
}
export declare class RevenueReportDto {
    dateFrom?: string;
    dateTo?: string;
    groupBy?: GroupByPeriod;
    includeDetails?: boolean;
}
export declare class BarbersReportDto {
    dateFrom?: string;
    dateTo?: string;
    includeMetrics?: boolean;
}
export declare class InventoryReportDto {
    category?: string;
    lowStock?: boolean;
    activeOnly?: boolean;
}
export declare class ClientsReportDto {
    dateFrom?: string;
    dateTo?: string;
    activeOnly?: boolean;
    includeStats?: boolean;
}
export declare class GenerateReportDto {
    type: ReportType;
    dateFrom?: string;
    dateTo?: string;
    format?: ReportFormat;
    groupBy?: GroupByPeriod;
    includeDetails?: boolean;
    filters?: string;
}
export declare class ReportParamsDto {
    dateFrom?: string;
    dateTo?: string;
    format?: ReportFormat;
}
export declare class AnalyticsFiltersDto {
    dateFrom?: string;
    dateTo?: string;
    groupBy?: GroupByPeriod;
    includeComparison?: boolean;
}
export declare class BusinessMetricsDto {
    dateFrom?: string;
    dateTo?: string;
    includeDetails?: boolean;
}
export declare class PerformanceReportDto {
    dateFrom?: string;
    dateTo?: string;
    barberId?: string;
    includeMetrics?: boolean;
}
//# sourceMappingURL=report.dto.d.ts.map