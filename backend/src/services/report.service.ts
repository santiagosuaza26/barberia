/**
 * Report Service
 * Handles reporting and analytics business logic
 */

import { prisma } from '@/config/database.config';
import { ReportType, ReportFormat, GroupByPeriod } from '@/models/dto/report.dto';
import { AppointmentStatus } from '@prisma/client';
import { PaymentStatus } from '@prisma/client';
import { UserRole, UserStatus } from '@prisma/client';
import { AppError } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';

export interface ReportFilters {
  dateFrom?: string;
  dateTo?: string;
  groupBy?: GroupByPeriod;
  includeDetails?: boolean;
}

export class ReportService {
  /**
   * Get dashboard data
   */
  public async getDashboard(filters: ReportFilters = {}): Promise<ApiResponse<any>> {
    try {
      const { dateFrom, dateTo } = filters;
      const where = this.buildDateWhereClause(dateFrom, dateTo);

      // Get key metrics
      const [
        totalAppointments,
        completedAppointments,
        totalRevenue,
        activeClients,
        activeBarbers,
        lowStockProducts,
      ] = await Promise.all([
        // Total appointments
        prisma.appointment.count({ where }),

        // Completed appointments
        prisma.appointment.count({
          where: { ...where, status: AppointmentStatus.COMPLETED }
        }),

        // Total revenue
        prisma.payment.aggregate({
          where: {
            ...where,
            status: PaymentStatus.COMPLETED,
          },
          _sum: { amount: true },
        }),

        // Active clients
        prisma.user.count({
          where: {
            role: UserRole.CLIENT,
            status: UserStatus.ACTIVE,
          },
        }),

        // Active barbers
        prisma.user.count({
          where: {
            role: UserRole.BARBER,
            status: UserStatus.ACTIVE,
          },
        }),

        // Low stock products
        prisma.product.count({
          where: {
            isActive: true,
            currentStock: { lte: prisma.product.fields.minStock },
          },
        }),
      ]);

      // Get recent appointments
      const recentAppointments = await prisma.appointment.findMany({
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

      // Get top services
      const topServices = await prisma.service.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: {
              appointments: {
                where: {
                  status: AppointmentStatus.COMPLETED,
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
    } catch (error) {
      throw new AppError('Error retrieving dashboard data', 500, 'DASHBOARD_ERROR');
    }
  }

  /**
   * Get appointments report
   */
  public async getAppointmentsReport(filters: ReportFilters = {}): Promise<ApiResponse<any>> {
    try {
      const { dateFrom, dateTo, groupBy } = filters;
      const where = this.buildDateWhereClause(dateFrom, dateTo);

      // Get appointment statistics
      const stats = await prisma.appointment.aggregate({
        where,
        _count: { id: true },
        _avg: { price: true },
        _sum: { price: true },
      });

      // Get status breakdown
      const statusBreakdown = await prisma.appointment.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
        _sum: { price: true },
      });

      // Get appointments by date (if grouping by day)
      let appointmentsByDate = [];
      if (groupBy === GroupByPeriod.DAY) {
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
        ...(groupBy === GroupByPeriod.DAY ? { appointmentsByDate } : {}),
      };

      return {
        success: true,
        data: reportData,
        message: 'Reporte de citas obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving appointments report', 500, 'APPOINTMENTS_REPORT_ERROR');
    }
  }

  /**
   * Get revenue report
   */
  public async getRevenueReport(filters: ReportFilters = {}): Promise<ApiResponse<any>> {
    try {
      const { dateFrom, dateTo, groupBy } = filters;
      const where = this.buildDateWhereClause(dateFrom, dateTo);

      // Get revenue statistics
      const stats = await prisma.payment.aggregate({
        where: {
          ...where,
          status: PaymentStatus.COMPLETED,
        },
        _count: { id: true },
        _sum: { amount: true },
        _avg: { amount: true },
      });

      // Get revenue by payment method
      const methodBreakdown = await prisma.payment.groupBy({
        by: ['method'],
        where: {
          ...where,
          status: PaymentStatus.COMPLETED,
        },
        _count: { id: true },
        _sum: { amount: true },
      });

      // Get revenue by date (if grouping by day)
      let revenueByDate = [];
      if (groupBy === GroupByPeriod.DAY) {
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
        ...(groupBy === GroupByPeriod.DAY ? { revenueByDate } : {}),
      };

      return {
        success: true,
        data: reportData,
        message: 'Reporte de ingresos obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving revenue report', 500, 'REVENUE_REPORT_ERROR');
    }
  }

  /**
   * Get barbers performance report
   */
  public async getBarbersReport(filters: ReportFilters = {}): Promise<ApiResponse<any>> {
    try {
      const { dateFrom, dateTo } = filters;
      const where = this.buildDateWhereClause(dateFrom, dateTo);

      // Get barbers with their appointment statistics
      const barbers = await prisma.user.findMany({
        where: {
          role: UserRole.BARBER,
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
        const completedAppointments = appointments.filter(apt => apt.status === AppointmentStatus.COMPLETED);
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

      // Sort by total revenue
      barbersPerformance.sort((a, b) => b.totalRevenue - a.totalRevenue);

      return {
        success: true,
        data: barbersPerformance,
        message: 'Reporte de rendimiento de barberos obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving barbers report', 500, 'BARBERS_REPORT_ERROR');
    }
  }

  /**
   * Get inventory report
   */
  public async getInventoryReport(filters: any = {}): Promise<ApiResponse<any>> {
    try {
      const where: any = { isActive: true };

      if (filters.category) {
        where.category = filters.category;
      }

      if (filters.lowStock) {
        where.currentStock = { lte: prisma.product.fields.minStock };
      }

      // Get inventory statistics
      const stats = await prisma.product.aggregate({
        where,
        _count: { id: true },
        _sum: { currentStock: true, price: true },
        _avg: { currentStock: true, price: true },
      });

      // Get category breakdown
      const categoryBreakdown = await prisma.product.groupBy({
        by: ['category'],
        where,
        _count: { id: true },
        _sum: { currentStock: true, price: true },
      });

      // Get low stock products
      const lowStockProducts = await prisma.product.findMany({
        where: {
          isActive: true,
          currentStock: { lte: prisma.product.fields.minStock },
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
    } catch (error) {
      throw new AppError('Error retrieving inventory report', 500, 'INVENTORY_REPORT_ERROR');
    }
  }

  /**
   * Get clients report
   */
  public async getClientsReport(filters: ReportFilters = {}): Promise<ApiResponse<any>> {
    try {
      const { dateFrom, dateTo } = filters;
      const where = this.buildDateWhereClause(dateFrom, dateTo);

      // Get client statistics
      const clientStats = await prisma.user.findMany({
        where: {
          role: UserRole.CLIENT,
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
              status: PaymentStatus.COMPLETED,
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
                  status: PaymentStatus.COMPLETED,
                  createdAt: where.createdAt,
                },
              },
            },
          },
        },
      });

      const clientsData = clientStats.map(client => {
        const appointments = client.appointmentsAsClient;
        const completedAppointments = appointments.filter(apt => apt.status === AppointmentStatus.COMPLETED);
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

      // Sort by total spent
      clientsData.sort((a, b) => b.totalSpent - a.totalSpent);

      return {
        success: true,
        data: clientsData,
        message: 'Reporte de clientes obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving clients report', 500, 'CLIENTS_REPORT_ERROR');
    }
  }

  /**
   * Generate custom report
   */
  public async generateReport(
    type: ReportType,
    format: ReportFormat = ReportFormat.JSON,
    filters: ReportFilters = {}
  ): Promise<ApiResponse<any>> {
    try {
      let reportData: any = {};

      switch (type) {
        case ReportType.DASHBOARD:
          reportData = await this.getDashboard(filters);
          break;
        case ReportType.APPOINTMENTS:
          reportData = await this.getAppointmentsReport(filters);
          break;
        case ReportType.REVENUE:
          reportData = await this.getRevenueReport(filters);
          break;
        case ReportType.BARBERS:
          reportData = await this.getBarbersReport(filters);
          break;
        case ReportType.INVENTORY:
          reportData = await this.getInventoryReport(filters);
          break;
        case ReportType.CLIENTS:
          reportData = await this.getClientsReport(filters);
          break;
        default:
          throw new AppError('Invalid report type', 400, 'INVALID_REPORT_TYPE');
      }

      // In a real application, you would format the data according to the requested format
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error generating report', 500, 'REPORT_GENERATION_ERROR');
    }
  }

  /**
   * Get business metrics
   */
  public async getBusinessMetrics(filters: ReportFilters = {}): Promise<ApiResponse<any>> {
    try {
      const { dateFrom, dateTo } = filters;
      const where = this.buildDateWhereClause(dateFrom, dateTo);

      // Get comprehensive business metrics
      const [
        appointmentStats,
        paymentStats,
        userStats,
        serviceStats,
      ] = await Promise.all([
        // Appointment metrics
        prisma.appointment.aggregate({
          where,
          _count: { id: true },
          _avg: { price: true },
        }),

        // Payment metrics
        prisma.payment.aggregate({
          where: {
            ...where,
            status: PaymentStatus.COMPLETED,
          },
          _count: { id: true },
          _sum: { amount: true },
        }),

        // User metrics
        prisma.user.groupBy({
          by: ['role'],
          where: { status: 'ACTIVE' },
          _count: { id: true },
        }),

        // Service metrics
        prisma.service.aggregate({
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
    } catch (error) {
      throw new AppError('Error retrieving business metrics', 500, 'BUSINESS_METRICS_ERROR');
    }
  }

  /**
   * Get appointments grouped by date
   */
  private async getAppointmentsGroupedByDate(where: any): Promise<any[]> {
    const appointments = await prisma.appointment.findMany({
      where,
      select: {
        appointmentDate: true,
        status: true,
        price: true,
      },
    });

    // Group by date
    const groupedByDate: { [key: string]: { count: number; revenue: number; completed: number } } = {};

    appointments.forEach(appointment => {
      const date = appointment.appointmentDate.toISOString().split('T')[0];
      if (date && !groupedByDate[date]) {
        groupedByDate[date] = { count: 0, revenue: 0, completed: 0 };
      }
      if (date) {
        groupedByDate[date] = groupedByDate[date] || { count: 0, revenue: 0, completed: 0 };
        groupedByDate[date].count += 1;
        groupedByDate[date].revenue += Number(appointment.price);
        if (appointment.status === AppointmentStatus.COMPLETED) {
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

  /**
   * Get revenue grouped by date
   */
  private async getRevenueGroupedByDate(where: any): Promise<any[]> {
    const payments = await prisma.payment.findMany({
      where: {
        ...where,
        status: PaymentStatus.COMPLETED,
      },
      select: {
        createdAt: true,
        amount: true,
        method: true,
      },
    });

    // Group by date
    const groupedByDate: { [key: string]: { total: number; count: number; byMethod: { [key: string]: number } } } = {};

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

  /**
   * Build date where clause for queries
   */
  private buildDateWhereClause(dateFrom?: string, dateTo?: string): any {
    const where: any = {};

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

  /**
   * Get performance analytics
   */
  public async getPerformanceAnalytics(filters: ReportFilters = {}): Promise<ApiResponse<any>> {
    try {
      const { dateFrom, dateTo } = filters;
      const where = this.buildDateWhereClause(dateFrom, dateTo);

      // Get performance metrics
      const [
        appointmentTrends,
        revenueTrends,
        barberPerformance,
        servicePopularity,
      ] = await Promise.all([
        // Appointment trends
        this.getAppointmentsGroupedByDate(where),

        // Revenue trends
        this.getRevenueGroupedByDate(where),

        // Barber performance
        this.getBarbersReport(filters),

        // Service popularity
        prisma.service.findMany({
          where: { isActive: true },
          include: {
            _count: {
              select: {
                appointments: {
                  where: {
                    status: AppointmentStatus.COMPLETED,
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
    } catch (error) {
      throw new AppError('Error retrieving performance analytics', 500, 'PERFORMANCE_ANALYTICS_ERROR');
    }
  }

  /**
   * Export report data
   */
  public async exportReport(
    type: ReportType,
    format: ReportFormat,
    filters: ReportFilters = {}
  ): Promise<ApiResponse<any>> {
    try {
      const reportResult = await this.generateReport(type, format, filters);

      if (!reportResult.success || !reportResult.data) {
        throw new AppError('Error generating report for export', 500, 'EXPORT_ERROR');
      }

      // In a real application, you would format the data for the specific format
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error exporting report', 500, 'REPORT_EXPORT_ERROR');
    }
  }
}