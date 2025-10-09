/**
 * Report Controller
 * Handles HTTP requests for reporting and analytics operations
 */

import { Request, Response, NextFunction } from 'express';
import { prisma } from '@/config/database.config';
import { ReportService } from '@/services/report.service';
import { AppError, asyncHandler } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import {
  DashboardReportDto,
  AppointmentsReportDto,
  RevenueReportDto,
  BarbersReportDto,
  InventoryReportDto,
  ClientsReportDto,
  GenerateReportDto,
  ReportParamsDto,
  AnalyticsFiltersDto,
  BusinessMetricsDto,
  PerformanceReportDto,
  ReportType,
  ReportFormat,
  GroupByPeriod,
} from '@/models/dto/report.dto';

export class ReportController {
  private reportService: ReportService;

  constructor() {
    this.reportService = new ReportService();
  }

  /**
   * Get dashboard data
   */
  public getDashboard = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    const result = await this.reportService.getDashboard({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
    });

    res.status(200).json(result);
  });

  /**
   * Get appointments report
   */
  public getAppointments = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo, barberId, status, groupBy } = req.query;

    const result = await this.reportService.getAppointmentsReport({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      groupBy: groupBy as GroupByPeriod,
    });

    res.status(200).json(result);
  });

  /**
   * Get revenue report
   */
  public getRevenue = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo, groupBy, includeDetails } = req.query;

    const result = await this.reportService.getRevenueReport({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      groupBy: groupBy as GroupByPeriod,
      includeDetails: includeDetails === 'true',
    });

    res.status(200).json(result);
  });

  /**
   * Get barbers performance report
   */
  public getBarbers = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo, includeMetrics } = req.query;

    const result = await this.reportService.getBarbersReport({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      includeDetails: includeMetrics === 'true',
    });

    res.status(200).json(result);
  });

  /**
   * Get inventory report
   */
  public getInventory = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { category, lowStock, activeOnly } = req.query;

    const result = await this.reportService.getInventoryReport({
      category: category as string,
      lowStock: lowStock === 'true',
      activeOnly: activeOnly === 'true',
    });

    res.status(200).json(result);
  });

  /**
   * Get clients report
   */
  public getClients = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo, activeOnly, includeStats } = req.query;

    const result = await this.reportService.getClientsReport({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      includeDetails: includeStats === 'true',
    });

    res.status(200).json(result);
  });

  /**
   * Generate custom report
   */
  public generateReport = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { type, format, dateFrom, dateTo, groupBy, includeDetails } = req.body;

    if (!type) {
      throw new AppError('Report type is required', 400, 'REPORT_TYPE_REQUIRED');
    }

    const result = await this.reportService.generateReport(
      type as ReportType,
      (format as ReportFormat) || ReportFormat.JSON,
      {
        dateFrom: dateFrom as string,
        dateTo: dateTo as string,
        groupBy: groupBy as GroupByPeriod,
        includeDetails: includeDetails === true,
      }
    );

    res.status(200).json(result);
  });

  /**
   * Get business metrics
   */
  public getBusinessMetrics = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo, includeDetails } = req.query;

    const result = await this.reportService.getBusinessMetrics({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      includeDetails: includeDetails === 'true',
    });

    res.status(200).json(result);
  });

  /**
   * Get performance analytics
   */
  public getPerformanceAnalytics = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo, groupBy, includeComparison } = req.query;

    const result = await this.reportService.getPerformanceAnalytics({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      groupBy: groupBy as GroupByPeriod,
      includeDetails: includeComparison === 'true',
    });

    res.status(200).json(result);
  });

  /**
   * Export report data
   */
  public exportReport = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { type, format, dateFrom, dateTo } = req.query;

    if (!type) {
      throw new AppError('Report type is required', 400, 'REPORT_TYPE_REQUIRED');
    }

    const result = await this.reportService.exportReport(
      type as ReportType,
      (format as ReportFormat) || ReportFormat.JSON,
      {
        dateFrom: dateFrom as string,
        dateTo: dateTo as string,
      }
    );

    // Set appropriate headers for file download
    const fileName = `${type}-report-${new Date().toISOString().split('T')[0]}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    if (format === ReportFormat.PDF) {
      res.setHeader('Content-Type', 'application/pdf');
    } else if (format === ReportFormat.EXCEL) {
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    } else if (format === ReportFormat.CSV) {
      res.setHeader('Content-Type', 'text/csv');
    } else {
      res.setHeader('Content-Type', 'application/json');
    }

    res.status(200).json(result);
  });

  /**
   * Get appointment trends
   */
  public getAppointmentTrends = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo, groupBy } = req.query;

    const result = await this.reportService.getAppointmentsReport({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      groupBy: groupBy as GroupByPeriod,
    });

    if (!result.success || !result.data) {
      throw new AppError('Error retrieving appointment trends', 500, 'TRENDS_ERROR');
    }

    const trendsData = {
      trends: result.data.appointmentsByDate || [],
      summary: {
        totalAppointments: result.data.summary.totalAppointments,
        totalRevenue: result.data.summary.totalRevenue,
      },
    };

    const responseResult: ApiResponse<any> = {
      success: true,
      data: trendsData,
      message: 'Tendencias de citas obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(responseResult);
  });

  /**
   * Get revenue trends
   */
  public getRevenueTrends = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo, groupBy } = req.query;

    const result = await this.reportService.getRevenueReport({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      groupBy: groupBy as GroupByPeriod,
    });

    if (!result.success || !result.data) {
      throw new AppError('Error retrieving revenue trends', 500, 'TRENDS_ERROR');
    }

    const trendsData = {
      trends: result.data.revenueByDate || [],
      summary: {
        totalRevenue: result.data.summary.totalRevenue,
        totalPayments: result.data.summary.totalPayments,
      },
    };

    const responseResult: ApiResponse<any> = {
      success: true,
      data: trendsData,
      message: 'Tendencias de ingresos obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(responseResult);
  });

  /**
   * Get service performance
   */
  public getServicePerformance = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    // Get services with appointment counts
    const services = await prisma.service.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: {
            appointments: {
              where: {
                status: 'COMPLETED',
                appointmentDate: dateFrom || dateTo ? {
                  ...(dateFrom ? { gte: new Date(dateFrom as string) } : {}),
                  ...(dateTo ? { lte: new Date(dateTo as string) } : {}),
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

    const result: ApiResponse<any[]> = {
      success: true,
      data: servicePerformance,
      message: 'Rendimiento de servicios obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get client analytics
   */
  public getClientAnalytics = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    const result = await this.reportService.getClientsReport({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      includeDetails: true,
    });

    if (!result.success || !result.data) {
      throw new AppError('Error retrieving client analytics', 500, 'ANALYTICS_ERROR');
    }

    // Calculate additional analytics
    const totalClients = result.data.length;
    const totalSpent = result.data.reduce((sum: number, client: any) => sum + client.totalSpent, 0);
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

    const responseResult: ApiResponse<any> = {
      success: true,
      data: analyticsData,
      message: 'Análisis de clientes obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(responseResult);
  });

  /**
   * Get operational metrics
   */
  public getOperationalMetrics = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    // Get operational data
    const [
      appointmentStats,
      paymentStats,
      userStats,
      serviceStats,
    ] = await Promise.all([
      prisma.appointment.aggregate({
        where: {
          appointmentDate: dateFrom || dateTo ? {
            ...(dateFrom ? { gte: new Date(dateFrom as string) } : {}),
            ...(dateTo ? { lte: new Date(dateTo as string) } : {}),
          } : undefined,
        },
        _count: { id: true },
      }),

      prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: dateFrom || dateTo ? {
            ...(dateFrom ? { gte: new Date(dateFrom as string) } : {}),
            ...(dateTo ? { lte: new Date(dateTo as string) } : {}),
          } : undefined,
        },
        _count: { id: true },
        _sum: { amount: true },
      }),

      prisma.user.groupBy({
        by: ['role'],
        where: { status: 'ACTIVE' },
        _count: { id: true },
      }),

      prisma.service.aggregate({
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

    const result: ApiResponse<any> = {
      success: true,
      data: operationalMetrics,
      message: 'Métricas operacionales obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get comparative analysis
   */
  public getComparativeAnalysis = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { period1From, period1To, period2From, period2To } = req.query;

    if (!period1From || !period1To || !period2From || !period2To) {
      throw new AppError('Both periods are required for comparison', 400, 'PERIODS_REQUIRED');
    }

    // Get data for both periods
    const [period1Data, period2Data] = await Promise.all([
      this.reportService.getBusinessMetrics({
        dateFrom: period1From as string,
        dateTo: period1To as string,
      }),
      this.reportService.getBusinessMetrics({
        dateFrom: period2From as string,
        dateTo: period2To as string,
      }),
    ]);

    if (!period1Data.success || !period2Data.success) {
      throw new AppError('Error retrieving comparative data', 500, 'COMPARISON_ERROR');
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
        // Calculate percentage changes between periods
        appointmentChange: period2Data.data?.appointments.total && period1Data.data?.appointments.total
          ? ((period2Data.data.appointments.total - period1Data.data.appointments.total) / period1Data.data.appointments.total) * 100
          : 0,
        revenueChange: period2Data.data?.revenue.total && period1Data.data?.revenue.total
          ? ((period2Data.data.revenue.total - period1Data.data.revenue.total) / period1Data.data.revenue.total) * 100
          : 0,
      },
    };

    const result: ApiResponse<any> = {
      success: true,
      data: comparison,
      message: 'Análisis comparativo obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get real-time metrics
   */
  public getRealTimeMetrics = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const now = new Date();

    // Get today's appointments
    const todayAppointments = await prisma.appointment.count({
      where: {
        appointmentDate: {
          gte: startOfDay,
          lte: now,
        },
      },
    });

    // Get today's completed appointments
    const completedToday = await prisma.appointment.count({
      where: {
        status: 'COMPLETED',
        completedAt: {
          gte: startOfDay,
          lte: now,
        },
      },
    });

    // Get today's revenue
    const todayRevenue = await prisma.payment.aggregate({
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
      // Add more real-time metrics as needed
    };

    const result: ApiResponse<any> = {
      success: true,
      data: realTimeData,
      message: 'Métricas en tiempo real obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get productivity metrics
   */
  public getProductivityMetrics = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo, barberId } = req.query;

    // Get barber productivity data
    const barbers = await prisma.user.findMany({
      where: {
        role: 'BARBER',
        status: 'ACTIVE',
        ...(barberId ? { id: barberId as string } : {}),
      },
      include: {
        appointmentsAsBarber: {
          where: {
            appointmentDate: dateFrom || dateTo ? {
              ...(dateFrom ? { gte: new Date(dateFrom as string) } : {}),
              ...(dateTo ? { lte: new Date(dateTo as string) } : {}),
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
        totalHours: completed.reduce((sum, apt) => sum + apt.duration, 0) / 60, // Convert to hours
        productivity: appointments.length > 0 ? (completed.length / appointments.length) * 100 : 0,
        averageRevenuePerHour: 0, // Would need to calculate based on working hours
      };
    });

    const result: ApiResponse<any[]> = {
      success: true,
      data: productivityData,
      message: 'Métricas de productividad obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get financial summary
   */
  public getFinancialSummary = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    // Get financial data
    const [
      totalRevenue,
      totalPayments,
      pendingPayments,
      refundedPayments,
    ] = await Promise.all([
      prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: dateFrom || dateTo ? {
            ...(dateFrom ? { gte: new Date(dateFrom as string) } : {}),
            ...(dateTo ? { lte: new Date(dateTo as string) } : {}),
          } : undefined,
        },
        _sum: { amount: true },
      }),

      prisma.payment.count({
        where: {
          status: 'COMPLETED',
          createdAt: dateFrom || dateTo ? {
            ...(dateFrom ? { gte: new Date(dateFrom as string) } : {}),
            ...(dateTo ? { lte: new Date(dateTo as string) } : {}),
          } : undefined,
        },
      }),

      prisma.payment.count({
        where: {
          status: 'PENDING',
          createdAt: dateFrom || dateTo ? {
            ...(dateFrom ? { gte: new Date(dateFrom as string) } : {}),
            ...(dateTo ? { lte: new Date(dateTo as string) } : {}),
          } : undefined,
        },
      }),

      prisma.payment.count({
        where: {
          status: 'REFUNDED',
          createdAt: dateFrom || dateTo ? {
            ...(dateFrom ? { gte: new Date(dateFrom as string) } : {}),
            ...(dateTo ? { lte: new Date(dateTo as string) } : {}),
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
        // Calculate total pending amount
      },
      refunds: {
        totalRefunds: refundedPayments,
        // Calculate total refunded amount
      },
      netIncome: Number(totalRevenue._sum.amount || 0) - (refundedPayments * 0), // Simplified calculation
    };

    const result: ApiResponse<any> = {
      success: true,
      data: financialSummary,
      message: 'Resumen financiero obtenido exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Get growth metrics
   */
  public getGrowthMetrics = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { months = 6 } = req.query;
    const monthsNum = parseInt(months as string);

    // Calculate date ranges for comparison
    const now = new Date();
    const currentPeriodStart = new Date(now.getFullYear(), now.getMonth() - monthsNum, 1);
    const previousPeriodStart = new Date(now.getFullYear(), now.getMonth() - (monthsNum * 2), 1);
    const previousPeriodEnd = new Date(now.getFullYear(), now.getMonth() - monthsNum, 0);

    // Get current period data
    const currentPeriod = await this.reportService.getBusinessMetrics({
      dateFrom: currentPeriodStart.toISOString(),
      dateTo: now.toISOString(),
    });

    // Get previous period data
    const previousPeriod = await this.reportService.getBusinessMetrics({
      dateFrom: previousPeriodStart.toISOString(),
      dateTo: previousPeriodEnd.toISOString(),
    });

    if (!currentPeriod.success || !previousPeriod.success) {
      throw new AppError('Error retrieving growth data', 500, 'GROWTH_ERROR');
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
        appointmentGrowth: 0, // Calculate percentage growth
        revenueGrowth: 0, // Calculate percentage growth
        clientGrowth: 0, // Calculate percentage growth
      },
    };

    const result: ApiResponse<any> = {
      success: true,
      data: growthMetrics,
      message: 'Métricas de crecimiento obtenidas exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });
}