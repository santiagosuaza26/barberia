"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportService = void 0;
const database_config_1 = require("@/config/database.config");
const report_dto_1 = require("@/models/dto/report.dto");
const client_1 = require("@prisma/client");
const client_2 = require("@prisma/client");
const client_3 = require("@prisma/client");
const error_middleware_1 = require("@/middleware/error.middleware");
class ReportService {
    async getDashboard(filters = {}) {
        try {
            const { dateFrom, dateTo } = filters;
            const where = this.buildDateWhereClause(dateFrom, dateTo);
            const [totalAppointments, completedAppointments, totalRevenue, activeClients, activeBarbers, lowStockProducts,] = await Promise.all([
                database_config_1.prisma.appointment.count({ where }),
                database_config_1.prisma.appointment.count({
                    where: { ...where, status: client_1.AppointmentStatus.COMPLETED }
                }),
                database_config_1.prisma.payment.aggregate({
                    where: {
                        ...where,
                        status: client_2.PaymentStatus.COMPLETED,
                    },
                    _sum: { amount: true },
                }),
                database_config_1.prisma.user.count({
                    where: {
                        role: client_3.UserRole.CLIENT,
                        status: client_3.UserStatus.ACTIVE,
                    },
                }),
                database_config_1.prisma.user.count({
                    where: {
                        role: client_3.UserRole.BARBER,
                        status: client_3.UserStatus.ACTIVE,
                    },
                }),
                database_config_1.prisma.product.count({
                    where: {
                        isActive: true,
                        currentStock: { lte: database_config_1.prisma.product.fields.minStock },
                    },
                }),
            ]);
            const recentAppointments = await database_config_1.prisma.appointment.findMany({
                where,
                include: {
                    client: {
                        select: { id: true, firstName: true, lastName: true },
                    },
                    barber: {
                        select: { id: true, firstName: true, lastName: true },
                    },
                    service: {
                        select: { id: true, name: true, category: true },
                    },
                },
                orderBy: { appointmentDate: 'desc' },
                take: 5,
            });
            const topServices = await database_config_1.prisma.service.findMany({
                where: { isActive: true },
                include: {
                    _count: {
                        select: {
                            appointments: {
                                where: {
                                    status: client_1.AppointmentStatus.COMPLETED,
                                    appointmentDate: where.appointmentDate,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    appointments: { _count: 'desc' },
                },
                take: 5,
            });
            const dashboardData = {
                summary: {
                    totalAppointments,
                    completedAppointments,
                    totalRevenue: totalRevenue._sum.amount || 0,
                    activeClients,
                    activeBarbers,
                    lowStockProducts,
                    completionRate: totalAppointments > 0 ? (completedAppointments / totalAppointments) * 100 : 0,
                },
                recentActivity: {
                    appointments: recentAppointments,
                },
                topServices: topServices.map(service => ({
                    id: service.id,
                    name: service.name,
                    category: service.category,
                    appointmentCount: service._count.appointments,
                })),
            };
            return {
                success: true,
                data: dashboardData,
                message: 'Datos del dashboard obtenidos exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving dashboard data', 500, 'DASHBOARD_ERROR');
        }
    }
    async getAppointmentsReport(filters = {}) {
        try {
            const { dateFrom, dateTo, groupBy } = filters;
            const where = this.buildDateWhereClause(dateFrom, dateTo);
            const stats = await database_config_1.prisma.appointment.aggregate({
                where,
                _count: { id: true },
                _avg: { price: true },
                _sum: { price: true },
            });
            const statusBreakdown = await database_config_1.prisma.appointment.groupBy({
                by: ['status'],
                where,
                _count: { id: true },
                _sum: { price: true },
            });
            let appointmentsByDate = [];
            if (groupBy === report_dto_1.GroupByPeriod.DAY) {
                appointmentsByDate = await this.getAppointmentsGroupedByDate(where);
            }
            const reportData = {
                summary: {
                    totalAppointments: stats._count.id,
                    totalRevenue: stats._sum.price || 0,
                    averagePrice: stats._avg.price || 0,
                },
                statusBreakdown: statusBreakdown.map(stat => ({
                    status: stat.status,
                    count: stat._count.id,
                    revenue: stat._sum.price || 0,
                })),
                ...(groupBy === report_dto_1.GroupByPeriod.DAY ? { appointmentsByDate } : {}),
            };
            return {
                success: true,
                data: reportData,
                message: 'Reporte de citas obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving appointments report', 500, 'APPOINTMENTS_REPORT_ERROR');
        }
    }
    async getRevenueReport(filters = {}) {
        try {
            const { dateFrom, dateTo, groupBy } = filters;
            const where = this.buildDateWhereClause(dateFrom, dateTo);
            const stats = await database_config_1.prisma.payment.aggregate({
                where: {
                    ...where,
                    status: client_2.PaymentStatus.COMPLETED,
                },
                _count: { id: true },
                _sum: { amount: true },
                _avg: { amount: true },
            });
            const methodBreakdown = await database_config_1.prisma.payment.groupBy({
                by: ['method'],
                where: {
                    ...where,
                    status: client_2.PaymentStatus.COMPLETED,
                },
                _count: { id: true },
                _sum: { amount: true },
            });
            let revenueByDate = [];
            if (groupBy === report_dto_1.GroupByPeriod.DAY) {
                revenueByDate = await this.getRevenueGroupedByDate(where);
            }
            const reportData = {
                summary: {
                    totalRevenue: stats._sum.amount || 0,
                    totalPayments: stats._count.id,
                    averagePayment: stats._avg.amount || 0,
                },
                methodBreakdown: methodBreakdown.map(method => ({
                    method: method.method,
                    count: method._count.id,
                    revenue: method._sum.amount || 0,
                    percentage: stats._sum.amount ? ((Number(method._sum.amount) || 0) / Number(stats._sum.amount)) * 100 : 0,
                })),
                ...(groupBy === report_dto_1.GroupByPeriod.DAY ? { revenueByDate } : {}),
            };
            return {
                success: true,
                data: reportData,
                message: 'Reporte de ingresos obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving revenue report', 500, 'REVENUE_REPORT_ERROR');
        }
    }
    async getBarbersReport(filters = {}) {
        try {
            const { dateFrom, dateTo } = filters;
            const where = this.buildDateWhereClause(dateFrom, dateTo);
            const barbers = await database_config_1.prisma.user.findMany({
                where: {
                    role: client_3.UserRole.BARBER,
                    status: 'ACTIVE',
                },
                include: {
                    appointmentsAsBarber: {
                        where,
                        select: {
                            id: true,
                            status: true,
                            price: true,
                            appointmentDate: true,
                        },
                    },
                    _count: {
                        select: {
                            appointmentsAsBarber: {
                                where,
                            },
                        },
                    },
                },
            });
            const barbersPerformance = barbers.map(barber => {
                const appointments = barber.appointmentsAsBarber;
                const completedAppointments = appointments.filter(apt => apt.status === client_1.AppointmentStatus.COMPLETED);
                const totalRevenue = completedAppointments.reduce((sum, apt) => sum + Number(apt.price), 0);
                return {
                    id: barber.id,
                    name: `${barber.firstName} ${barber.lastName}`,
                    totalAppointments: appointments.length,
                    completedAppointments: completedAppointments.length,
                    totalRevenue,
                    averageRevenue: completedAppointments.length > 0 ? totalRevenue / completedAppointments.length : 0,
                    completionRate: appointments.length > 0 ? (completedAppointments.length / appointments.length) * 100 : 0,
                };
            });
            barbersPerformance.sort((a, b) => b.totalRevenue - a.totalRevenue);
            return {
                success: true,
                data: barbersPerformance,
                message: 'Reporte de rendimiento de barberos obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving barbers report', 500, 'BARBERS_REPORT_ERROR');
        }
    }
    async getInventoryReport(filters = {}) {
        try {
            const where = { isActive: true };
            if (filters.category) {
                where.category = filters.category;
            }
            if (filters.lowStock) {
                where.currentStock = { lte: database_config_1.prisma.product.fields.minStock };
            }
            const stats = await database_config_1.prisma.product.aggregate({
                where,
                _count: { id: true },
                _sum: { currentStock: true, price: true },
                _avg: { currentStock: true, price: true },
            });
            const categoryBreakdown = await database_config_1.prisma.product.groupBy({
                by: ['category'],
                where,
                _count: { id: true },
                _sum: { currentStock: true, price: true },
            });
            const lowStockProducts = await database_config_1.prisma.product.findMany({
                where: {
                    isActive: true,
                    currentStock: { lte: database_config_1.prisma.product.fields.minStock },
                },
                orderBy: { currentStock: 'asc' },
                take: 10,
            });
            const reportData = {
                summary: {
                    totalProducts: stats._count.id,
                    totalStockValue: stats._sum.price || 0,
                    totalStockQuantity: stats._sum.currentStock || 0,
                    averageStock: stats._avg.currentStock || 0,
                    averagePrice: stats._avg.price || 0,
                    lowStockProducts: lowStockProducts.length,
                },
                categoryBreakdown: categoryBreakdown.map(cat => ({
                    category: cat.category,
                    productCount: cat._count.id,
                    totalStock: cat._sum.currentStock || 0,
                    totalValue: cat._sum.price || 0,
                })),
                lowStockProducts: lowStockProducts.map(product => ({
                    id: product.id,
                    name: product.name,
                    sku: product.sku,
                    currentStock: product.currentStock,
                    minStock: product.minStock,
                    stockDifference: product.minStock - product.currentStock,
                })),
            };
            return {
                success: true,
                data: reportData,
                message: 'Reporte de inventario obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving inventory report', 500, 'INVENTORY_REPORT_ERROR');
        }
    }
    async getClientsReport(filters = {}) {
        try {
            const { dateFrom, dateTo } = filters;
            const where = this.buildDateWhereClause(dateFrom, dateTo);
            const clientStats = await database_config_1.prisma.user.findMany({
                where: {
                    role: client_3.UserRole.CLIENT,
                    status: 'ACTIVE',
                },
                include: {
                    appointmentsAsClient: {
                        where,
                        select: {
                            id: true,
                            status: true,
                            price: true,
                            appointmentDate: true,
                        },
                    },
                    payments: {
                        where: {
                            status: client_2.PaymentStatus.COMPLETED,
                            createdAt: where.createdAt,
                        },
                        select: {
                            id: true,
                            amount: true,
                        },
                    },
                    _count: {
                        select: {
                            appointmentsAsClient: {
                                where,
                            },
                            payments: {
                                where: {
                                    status: client_2.PaymentStatus.COMPLETED,
                                    createdAt: where.createdAt,
                                },
                            },
                        },
                    },
                },
            });
            const clientsData = clientStats.map(client => {
                const appointments = client.appointmentsAsClient;
                const completedAppointments = appointments.filter(apt => apt.status === client_1.AppointmentStatus.COMPLETED);
                const totalSpent = client.payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
                return {
                    id: client.id,
                    name: `${client.firstName} ${client.lastName}`,
                    email: client.email,
                    phone: client.phone,
                    totalAppointments: appointments.length,
                    completedAppointments: completedAppointments.length,
                    totalSpent,
                    averageSpent: completedAppointments.length > 0 ? totalSpent / completedAppointments.length : 0,
                    lastAppointment: appointments.length > 0 ?
                        appointments.sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime())[0]?.appointmentDate || null
                        : null,
                };
            });
            clientsData.sort((a, b) => b.totalSpent - a.totalSpent);
            return {
                success: true,
                data: clientsData,
                message: 'Reporte de clientes obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving clients report', 500, 'CLIENTS_REPORT_ERROR');
        }
    }
    async generateReport(type, format = report_dto_1.ReportFormat.JSON, filters = {}) {
        try {
            let reportData = {};
            switch (type) {
                case report_dto_1.ReportType.DASHBOARD:
                    reportData = await this.getDashboard(filters);
                    break;
                case report_dto_1.ReportType.APPOINTMENTS:
                    reportData = await this.getAppointmentsReport(filters);
                    break;
                case report_dto_1.ReportType.REVENUE:
                    reportData = await this.getRevenueReport(filters);
                    break;
                case report_dto_1.ReportType.BARBERS:
                    reportData = await this.getBarbersReport(filters);
                    break;
                case report_dto_1.ReportType.INVENTORY:
                    reportData = await this.getInventoryReport(filters);
                    break;
                case report_dto_1.ReportType.CLIENTS:
                    reportData = await this.getClientsReport(filters);
                    break;
                default:
                    throw new error_middleware_1.AppError('Invalid report type', 400, 'INVALID_REPORT_TYPE');
            }
            const formattedData = {
                reportType: type,
                format,
                generatedAt: new Date().toISOString(),
                filters,
                data: reportData.data,
            };
            return {
                success: true,
                data: formattedData,
                message: `Reporte ${type} generado exitosamente`,
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error generating report', 500, 'REPORT_GENERATION_ERROR');
        }
    }
    async getBusinessMetrics(filters = {}) {
        try {
            const { dateFrom, dateTo } = filters;
            const where = this.buildDateWhereClause(dateFrom, dateTo);
            const [appointmentStats, paymentStats, userStats, serviceStats,] = await Promise.all([
                database_config_1.prisma.appointment.aggregate({
                    where,
                    _count: { id: true },
                    _avg: { price: true },
                }),
                database_config_1.prisma.payment.aggregate({
                    where: {
                        ...where,
                        status: client_2.PaymentStatus.COMPLETED,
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
                    _avg: { price: true },
                }),
            ]);
            const metrics = {
                appointments: {
                    total: appointmentStats._count.id,
                    averagePrice: appointmentStats._avg.price || 0,
                },
                revenue: {
                    total: paymentStats._sum.amount || 0,
                    totalPayments: paymentStats._count.id,
                },
                users: {
                    total: userStats.reduce((sum, stat) => sum + stat._count.id, 0),
                    byRole: userStats.map(stat => ({
                        role: stat.role,
                        count: stat._count.id,
                    })),
                },
                services: {
                    total: serviceStats._count.id,
                    averagePrice: serviceStats._avg.price || 0,
                },
            };
            return {
                success: true,
                data: metrics,
                message: 'Métricas de negocio obtenidas exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving business metrics', 500, 'BUSINESS_METRICS_ERROR');
        }
    }
    async getAppointmentsGroupedByDate(where) {
        const appointments = await database_config_1.prisma.appointment.findMany({
            where,
            select: {
                appointmentDate: true,
                status: true,
                price: true,
            },
        });
        const groupedByDate = {};
        appointments.forEach(appointment => {
            const date = appointment.appointmentDate.toISOString().split('T')[0];
            if (date && !groupedByDate[date]) {
                groupedByDate[date] = { count: 0, revenue: 0, completed: 0 };
            }
            if (date) {
                groupedByDate[date] = groupedByDate[date] || { count: 0, revenue: 0, completed: 0 };
                groupedByDate[date].count += 1;
                groupedByDate[date].revenue += Number(appointment.price);
                if (appointment.status === client_1.AppointmentStatus.COMPLETED) {
                    groupedByDate[date].completed += 1;
                }
            }
        });
        return Object.entries(groupedByDate).map(([date, data]) => ({
            date,
            count: data.count,
            revenue: data.revenue,
            completed: data.completed,
            completionRate: data.count > 0 ? (data.completed / data.count) * 100 : 0,
        }));
    }
    async getRevenueGroupedByDate(where) {
        const payments = await database_config_1.prisma.payment.findMany({
            where: {
                ...where,
                status: client_2.PaymentStatus.COMPLETED,
            },
            select: {
                createdAt: true,
                amount: true,
                method: true,
            },
        });
        const groupedByDate = {};
        payments.forEach(payment => {
            const date = payment.createdAt.toISOString().split('T')[0];
            if (date) {
                groupedByDate[date] = groupedByDate[date] || { total: 0, count: 0, byMethod: {} };
                groupedByDate[date].total += Number(payment.amount);
                groupedByDate[date].count += 1;
                groupedByDate[date].byMethod[payment.method] =
                    (groupedByDate[date].byMethod[payment.method] || 0) + Number(payment.amount);
            }
        });
        return Object.entries(groupedByDate).map(([date, data]) => ({
            date,
            total: data.total,
            count: data.count,
            average: data.count > 0 ? data.total / data.count : 0,
            byMethod: data.byMethod,
        }));
    }
    buildDateWhereClause(dateFrom, dateTo) {
        const where = {};
        if (dateFrom || dateTo) {
            where.appointmentDate = {};
            if (dateFrom) {
                where.appointmentDate.gte = new Date(dateFrom);
            }
            if (dateTo) {
                where.appointmentDate.lte = new Date(dateTo);
            }
        }
        return where;
    }
    async getPerformanceAnalytics(filters = {}) {
        try {
            const { dateFrom, dateTo } = filters;
            const where = this.buildDateWhereClause(dateFrom, dateTo);
            const [appointmentTrends, revenueTrends, barberPerformance, servicePopularity,] = await Promise.all([
                this.getAppointmentsGroupedByDate(where),
                this.getRevenueGroupedByDate(where),
                this.getBarbersReport(filters),
                database_config_1.prisma.service.findMany({
                    where: { isActive: true },
                    include: {
                        _count: {
                            select: {
                                appointments: {
                                    where: {
                                        status: client_1.AppointmentStatus.COMPLETED,
                                        appointmentDate: where.appointmentDate,
                                    },
                                },
                            },
                        },
                    },
                    orderBy: {
                        appointments: { _count: 'desc' },
                    },
                    take: 10,
                }),
            ]);
            const analytics = {
                appointmentTrends,
                revenueTrends,
                topBarbers: barberPerformance.data?.slice(0, 5) || [],
                topServices: servicePopularity.map(service => ({
                    id: service.id,
                    name: service.name,
                    category: service.category,
                    appointmentCount: service._count.appointments,
                })),
            };
            return {
                success: true,
                data: analytics,
                message: 'Análisis de rendimiento obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving performance analytics', 500, 'PERFORMANCE_ANALYTICS_ERROR');
        }
    }
    async exportReport(type, format, filters = {}) {
        try {
            const reportResult = await this.generateReport(type, format, filters);
            if (!reportResult.success || !reportResult.data) {
                throw new error_middleware_1.AppError('Error generating report for export', 500, 'EXPORT_ERROR');
            }
            const exportData = {
                ...reportResult.data,
                exportedAt: new Date().toISOString(),
                format,
            };
            return {
                success: true,
                data: exportData,
                message: `Reporte exportado en formato ${format}`,
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error exporting report', 500, 'REPORT_EXPORT_ERROR');
        }
    }
}
exports.ReportService = ReportService;
//# sourceMappingURL=report.service.js.map