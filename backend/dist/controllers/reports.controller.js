"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const database_config_1 = require("@/config/database.config");
const report_service_1 = require("@/services/report.service");
const error_middleware_1 = require("@/middleware/error.middleware");
const report_dto_1 = require("@/models/dto/report.dto");
class ReportController {
    reportService;
    constructor() {
        this.reportService = new report_service_1.ReportService();
    }
    getDashboard = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const result = await this.reportService.getDashboard({
            dateFrom: dateFrom,
            dateTo: dateTo,
        });
        res.status(200).json(result);
    });
    getAppointments = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo, barberId, status, groupBy } = req.query;
        const result = await this.reportService.getAppointmentsReport({
            dateFrom: dateFrom,
            dateTo: dateTo,
            groupBy: groupBy,
        });
        res.status(200).json(result);
    });
    getRevenue = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo, groupBy, includeDetails } = req.query;
        const result = await this.reportService.getRevenueReport({
            dateFrom: dateFrom,
            dateTo: dateTo,
            groupBy: groupBy,
            includeDetails: includeDetails === 'true',
        });
        res.status(200).json(result);
    });
    getBarbers = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo, includeMetrics } = req.query;
        const result = await this.reportService.getBarbersReport({
            dateFrom: dateFrom,
            dateTo: dateTo,
            includeDetails: includeMetrics === 'true',
        });
        res.status(200).json(result);
    });
    getInventory = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { category, lowStock, activeOnly } = req.query;
        const result = await this.reportService.getInventoryReport({
            category: category,
            lowStock: lowStock === 'true',
            activeOnly: activeOnly === 'true',
        });
        res.status(200).json(result);
    });
    getClients = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo, activeOnly, includeStats } = req.query;
        const result = await this.reportService.getClientsReport({
            dateFrom: dateFrom,
            dateTo: dateTo,
            includeDetails: includeStats === 'true',
        });
        res.status(200).json(result);
    });
    generateReport = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { type, format, dateFrom, dateTo, groupBy, includeDetails } = req.body;
        if (!type) {
            throw new error_middleware_1.AppError('Report type is required', 400, 'REPORT_TYPE_REQUIRED');
        }
        const result = await this.reportService.generateReport(type, format || report_dto_1.ReportFormat.JSON, {
            dateFrom: dateFrom,
            dateTo: dateTo,
            groupBy: groupBy,
            includeDetails: includeDetails === true,
        });
        res.status(200).json(result);
    });
    getBusinessMetrics = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo, includeDetails } = req.query;
        const result = await this.reportService.getBusinessMetrics({
            dateFrom: dateFrom,
            dateTo: dateTo,
            includeDetails: includeDetails === 'true',
        });
        res.status(200).json(result);
    });
    getPerformanceAnalytics = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo, groupBy, includeComparison } = req.query;
        const result = await this.reportService.getPerformanceAnalytics({
            dateFrom: dateFrom,
            dateTo: dateTo,
            groupBy: groupBy,
            includeDetails: includeComparison === 'true',
        });
        res.status(200).json(result);
    });
    exportReport = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { type, format, dateFrom, dateTo } = req.query;
        if (!type) {
            throw new error_middleware_1.AppError('Report type is required', 400, 'REPORT_TYPE_REQUIRED');
        }
        const result = await this.reportService.exportReport(type, format || report_dto_1.ReportFormat.JSON, {
            dateFrom: dateFrom,
            dateTo: dateTo,
        });
        const fileName = `${type}-report-${new Date().toISOString().split('T')[0]}.${format}`;
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        if (format === report_dto_1.ReportFormat.PDF) {
            res.setHeader('Content-Type', 'application/pdf');
        }
        else if (format === report_dto_1.ReportFormat.EXCEL) {
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        }
        else if (format === report_dto_1.ReportFormat.CSV) {
            res.setHeader('Content-Type', 'text/csv');
        }
        else {
            res.setHeader('Content-Type', 'application/json');
        }
        res.status(200).json(result);
    });
    getAppointmentTrends = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo, groupBy } = req.query;
        const result = await this.reportService.getAppointmentsReport({
            dateFrom: dateFrom,
            dateTo: dateTo,
            groupBy: groupBy,
        });
        if (!result.success || !result.data) {
            throw new error_middleware_1.AppError('Error retrieving appointment trends', 500, 'TRENDS_ERROR');
        }
        const trendsData = {
            trends: result.data.appointmentsByDate || [],
            summary: {
                totalAppointments: result.data.summary.totalAppointments,
                totalRevenue: result.data.summary.totalRevenue,
            },
        };
        const responseResult = {
            success: true,
            data: trendsData,
            message: 'Tendencias de citas obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(responseResult);
    });
    getRevenueTrends = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo, groupBy } = req.query;
        const result = await this.reportService.getRevenueReport({
            dateFrom: dateFrom,
            dateTo: dateTo,
            groupBy: groupBy,
        });
        if (!result.success || !result.data) {
            throw new error_middleware_1.AppError('Error retrieving revenue trends', 500, 'TRENDS_ERROR');
        }
        const trendsData = {
            trends: result.data.revenueByDate || [],
            summary: {
                totalRevenue: result.data.summary.totalRevenue,
                totalPayments: result.data.summary.totalPayments,
            },
        };
        const responseResult = {
            success: true,
            data: trendsData,
            message: 'Tendencias de ingresos obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(responseResult);
    });
    getServicePerformance = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const services = await database_config_1.prisma.service.findMany({
            where: { isActive: true },
            include: {
                _count: {
                    select: {
                        appointments: {
                            where: {
                                status: 'COMPLETED',
                                appointmentDate: dateFrom || dateTo ? {
                                    ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                                    ...(dateTo ? { lte: new Date(dateTo) } : {}),
                                } : undefined,
                            },
                        },
                    },
                },
            },
            orderBy: {
                appointments: { _count: 'desc' },
            },
        });
        const servicePerformance = services.map(service => ({
            id: service.id,
            name: service.name,
            category: service.category,
            price: service.price,
            appointmentCount: service._count.appointments,
            totalRevenue: Number(service.price) * service._count.appointments,
        }));
        const result = {
            success: true,
            data: servicePerformance,
            message: 'Rendimiento de servicios obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getClientAnalytics = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const result = await this.reportService.getClientsReport({
            dateFrom: dateFrom,
            dateTo: dateTo,
            includeDetails: true,
        });
        if (!result.success || !result.data) {
            throw new error_middleware_1.AppError('Error retrieving client analytics', 500, 'ANALYTICS_ERROR');
        }
        const totalClients = result.data.length;
        const totalSpent = result.data.reduce((sum, client) => sum + client.totalSpent, 0);
        const averageSpent = totalClients > 0 ? totalSpent / totalClients : 0;
        const topClients = result.data.slice(0, 10);
        const analyticsData = {
            summary: {
                totalClients,
                totalSpent,
                averageSpent,
                topSpenders: topClients,
            },
            clients: result.data,
        };
        const responseResult = {
            success: true,
            data: analyticsData,
            message: 'Análisis de clientes obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(responseResult);
    });
    getOperationalMetrics = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const [appointmentStats, paymentStats, userStats, serviceStats,] = await Promise.all([
            database_config_1.prisma.appointment.aggregate({
                where: {
                    appointmentDate: dateFrom || dateTo ? {
                        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                        ...(dateTo ? { lte: new Date(dateTo) } : {}),
                    } : undefined,
                },
                _count: { id: true },
            }),
            database_config_1.prisma.payment.aggregate({
                where: {
                    status: 'COMPLETED',
                    createdAt: dateFrom || dateTo ? {
                        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                        ...(dateTo ? { lte: new Date(dateTo) } : {}),
                    } : undefined,
                },
                _count: { id: true },
                _sum: { amount: true },
            }),
            database_config_1.prisma.user.groupBy({
                by: ['role'],
                where: { status: 'ACTIVE' },
                _count: { id: true },
            }),
            database_config_1.prisma.service.aggregate({
                where: { isActive: true },
                _count: { id: true },
            }),
        ]);
        const operationalMetrics = {
            appointments: {
                total: appointmentStats._count.id,
            },
            revenue: {
                total: paymentStats._sum.amount || 0,
                totalPayments: paymentStats._count.id,
            },
            users: {
                total: userStats.reduce((sum, stat) => sum + stat._count.id, 0),
                byRole: userStats,
            },
            services: {
                total: serviceStats._count.id,
            },
        };
        const result = {
            success: true,
            data: operationalMetrics,
            message: 'Métricas operacionales obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getComparativeAnalysis = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { period1From, period1To, period2From, period2To } = req.query;
        if (!period1From || !period1To || !period2From || !period2To) {
            throw new error_middleware_1.AppError('Both periods are required for comparison', 400, 'PERIODS_REQUIRED');
        }
        const [period1Data, period2Data] = await Promise.all([
            this.reportService.getBusinessMetrics({
                dateFrom: period1From,
                dateTo: period1To,
            }),
            this.reportService.getBusinessMetrics({
                dateFrom: period2From,
                dateTo: period2To,
            }),
        ]);
        if (!period1Data.success || !period2Data.success) {
            throw new error_middleware_1.AppError('Error retrieving comparative data', 500, 'COMPARISON_ERROR');
        }
        const comparison = {
            period1: {
                from: period1From,
                to: period1To,
                data: period1Data.data,
            },
            period2: {
                from: period2From,
                to: period2To,
                data: period2Data.data,
            },
            changes: {
                appointmentChange: period2Data.data?.appointments.total && period1Data.data?.appointments.total
                    ? ((period2Data.data.appointments.total - period1Data.data.appointments.total) / period1Data.data.appointments.total) * 100
                    : 0,
                revenueChange: period2Data.data?.revenue.total && period1Data.data?.revenue.total
                    ? ((period2Data.data.revenue.total - period1Data.data.revenue.total) / period1Data.data.revenue.total) * 100
                    : 0,
            },
        };
        const result = {
            success: true,
            data: comparison,
            message: 'Análisis comparativo obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getRealTimeMetrics = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const now = new Date();
        const todayAppointments = await database_config_1.prisma.appointment.count({
            where: {
                appointmentDate: {
                    gte: startOfDay,
                    lte: now,
                },
            },
        });
        const completedToday = await database_config_1.prisma.appointment.count({
            where: {
                status: 'COMPLETED',
                completedAt: {
                    gte: startOfDay,
                    lte: now,
                },
            },
        });
        const todayRevenue = await database_config_1.prisma.payment.aggregate({
            where: {
                status: 'COMPLETED',
                completedAt: {
                    gte: startOfDay,
                    lte: now,
                },
            },
            _sum: { amount: true },
        });
        const realTimeData = {
            timestamp: now.toISOString(),
            today: {
                appointments: todayAppointments,
                completed: completedToday,
                revenue: todayRevenue._sum.amount || 0,
            },
        };
        const result = {
            success: true,
            data: realTimeData,
            message: 'Métricas en tiempo real obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getProductivityMetrics = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo, barberId } = req.query;
        const barbers = await database_config_1.prisma.user.findMany({
            where: {
                role: 'BARBER',
                status: 'ACTIVE',
                ...(barberId ? { id: barberId } : {}),
            },
            include: {
                appointmentsAsBarber: {
                    where: {
                        appointmentDate: dateFrom || dateTo ? {
                            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                            ...(dateTo ? { lte: new Date(dateTo) } : {}),
                        } : undefined,
                    },
                    select: {
                        id: true,
                        status: true,
                        price: true,
                        duration: true,
                    },
                },
            },
        });
        const productivityData = barbers.map(barber => {
            const appointments = barber.appointmentsAsBarber;
            const completed = appointments.filter(apt => apt.status === 'COMPLETED');
            return {
                id: barber.id,
                name: `${barber.firstName} ${barber.lastName}`,
                totalAppointments: appointments.length,
                completedAppointments: completed.length,
                totalRevenue: completed.reduce((sum, apt) => sum + Number(apt.price), 0),
                totalHours: completed.reduce((sum, apt) => sum + apt.duration, 0) / 60,
                productivity: appointments.length > 0 ? (completed.length / appointments.length) * 100 : 0,
                averageRevenuePerHour: 0,
            };
        });
        const result = {
            success: true,
            data: productivityData,
            message: 'Métricas de productividad obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getFinancialSummary = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const [totalRevenue, totalPayments, pendingPayments, refundedPayments,] = await Promise.all([
            database_config_1.prisma.payment.aggregate({
                where: {
                    status: 'COMPLETED',
                    createdAt: dateFrom || dateTo ? {
                        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                        ...(dateTo ? { lte: new Date(dateTo) } : {}),
                    } : undefined,
                },
                _sum: { amount: true },
            }),
            database_config_1.prisma.payment.count({
                where: {
                    status: 'COMPLETED',
                    createdAt: dateFrom || dateTo ? {
                        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                        ...(dateTo ? { lte: new Date(dateTo) } : {}),
                    } : undefined,
                },
            }),
            database_config_1.prisma.payment.count({
                where: {
                    status: 'PENDING',
                    createdAt: dateFrom || dateTo ? {
                        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                        ...(dateTo ? { lte: new Date(dateTo) } : {}),
                    } : undefined,
                },
            }),
            database_config_1.prisma.payment.count({
                where: {
                    status: 'REFUNDED',
                    createdAt: dateFrom || dateTo ? {
                        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                        ...(dateTo ? { lte: new Date(dateTo) } : {}),
                    } : undefined,
                },
            }),
        ]);
        const financialSummary = {
            revenue: {
                total: totalRevenue._sum.amount || 0,
                totalPayments,
            },
            outstanding: {
                pendingPayments,
            },
            refunds: {
                totalRefunds: refundedPayments,
            },
            netIncome: Number(totalRevenue._sum.amount || 0) - (refundedPayments * 0),
        };
        const result = {
            success: true,
            data: financialSummary,
            message: 'Resumen financiero obtenido exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    getGrowthMetrics = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { months = 6 } = req.query;
        const monthsNum = parseInt(months);
        const now = new Date();
        const currentPeriodStart = new Date(now.getFullYear(), now.getMonth() - monthsNum, 1);
        const previousPeriodStart = new Date(now.getFullYear(), now.getMonth() - (monthsNum * 2), 1);
        const previousPeriodEnd = new Date(now.getFullYear(), now.getMonth() - monthsNum, 0);
        const currentPeriod = await this.reportService.getBusinessMetrics({
            dateFrom: currentPeriodStart.toISOString(),
            dateTo: now.toISOString(),
        });
        const previousPeriod = await this.reportService.getBusinessMetrics({
            dateFrom: previousPeriodStart.toISOString(),
            dateTo: previousPeriodEnd.toISOString(),
        });
        if (!currentPeriod.success || !previousPeriod.success) {
            throw new error_middleware_1.AppError('Error retrieving growth data', 500, 'GROWTH_ERROR');
        }
        const growthMetrics = {
            currentPeriod: {
                start: currentPeriodStart.toISOString().split('T')[0],
                end: now.toISOString().split('T')[0],
                data: currentPeriod.data,
            },
            previousPeriod: {
                start: previousPeriodStart.toISOString().split('T')[0],
                end: previousPeriodEnd.toISOString().split('T')[0],
                data: previousPeriod.data,
            },
            growth: {
                appointmentGrowth: 0,
                revenueGrowth: 0,
                clientGrowth: 0,
            },
        };
        const result = {
            success: true,
            data: growthMetrics,
            message: 'Métricas de crecimiento obtenidas exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
}
exports.ReportController = ReportController;
//# sourceMappingURL=reports.controller.js.map