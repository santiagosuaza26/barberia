import { ReportType, ReportFormat, GroupByPeriod } from '@/models/dto/report.dto';
import { ApiResponse } from '@/types/global.types';
export interface ReportFilters {
    dateFrom?: string;
    dateTo?: string;
    groupBy?: GroupByPeriod;
    includeDetails?: boolean;
}
export declare class ReportService {
    getDashboard(filters?: ReportFilters): Promise<ApiResponse<any>>;
    getAppointmentsReport(filters?: ReportFilters): Promise<ApiResponse<any>>;
    getRevenueReport(filters?: ReportFilters): Promise<ApiResponse<any>>;
    getBarbersReport(filters?: ReportFilters): Promise<ApiResponse<any>>;
    getInventoryReport(filters?: any): Promise<ApiResponse<any>>;
    getClientsReport(filters?: ReportFilters): Promise<ApiResponse<any>>;
    generateReport(type: ReportType, format?: ReportFormat, filters?: ReportFilters): Promise<ApiResponse<any>>;
    getBusinessMetrics(filters?: ReportFilters): Promise<ApiResponse<any>>;
    private getAppointmentsGroupedByDate;
    private getRevenueGroupedByDate;
    private buildDateWhereClause;
    getPerformanceAnalytics(filters?: ReportFilters): Promise<ApiResponse<any>>;
    exportReport(type: ReportType, format: ReportFormat, filters?: ReportFilters): Promise<ApiResponse<any>>;
}
//# sourceMappingURL=report.service.d.ts.map