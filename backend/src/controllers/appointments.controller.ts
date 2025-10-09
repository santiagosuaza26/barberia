/**
 * Appointment Controller
 * Handles HTTP requests for appointment management operations
 */

import { Request, Response, NextFunction } from 'express';
import { AppointmentService } from '@/services/appointment.service';
import { AppError, asyncHandler } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
  AppointmentParamsDto,
  AppointmentQueryDto,
  ConfirmAppointmentDto,
  CancelAppointmentDto,
  RescheduleAppointmentDto,
  AppointmentFiltersDto,
} from '@/models/dto/appointment.dto';
import { AppointmentStatus } from '@/models/enums/appointment-status.enum';

export class AppointmentController {
  private appointmentService: AppointmentService;

  constructor() {
    this.appointmentService = new AppointmentService();
  }

  /**
   * Get all appointments
   */
  public getAll = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const query = req.query as any;
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;

    const filters = {
      status: query.status as AppointmentStatus,
      dateFrom: query.dateFrom as string,
      dateTo: query.dateTo as string,
      barberId: query.barberId as string,
      clientId: query.clientId as string,
      search: query.search as string,
    };

    const result = await this.appointmentService.getAllAppointments(page, limit, filters);

    res.status(200).json(result);
  });

  /**
   * Get appointment by ID
   */
  public getById = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.appointmentService.getAppointmentById(id);

    res.status(200).json(result);
  });

  /**
   * Create new appointment
   */
  public create = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const appointmentData: CreateAppointmentDto = req.body;

    const result = await this.appointmentService.createAppointment({
      clientId: appointmentData.clientId,
      barberId: appointmentData.barberId,
      serviceId: appointmentData.serviceId,
      dateTime: appointmentData.dateTime,
      notes: appointmentData.notes,
    });

    res.status(201).json(result);
  });

  /**
   * Update appointment
   */
  public update = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const updateData: UpdateAppointmentDto = req.body;

    const result = await this.appointmentService.updateAppointment(id, updateData);

    res.status(200).json(result);
  });

  /**
   * Delete appointment
   */
  public delete = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.appointmentService.deleteAppointment(id);

    res.status(200).json(result);
  });

  /**
   * Confirm appointment
   */
  public confirm = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { notes }: ConfirmAppointmentDto = req.body;

    const result = await this.appointmentService.confirmAppointment(id, notes);

    res.status(200).json(result);
  });

  /**
   * Cancel appointment
   */
  public cancel = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { reason }: CancelAppointmentDto = req.body;

    const result = await this.appointmentService.cancelAppointment(id, reason);

    res.status(200).json(result);
  });

  /**
   * Reschedule appointment
   */
  public reschedule = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { dateTime, barberId, reason }: RescheduleAppointmentDto = req.body;

    const result = await this.appointmentService.rescheduleAppointment(
      id,
      dateTime,
      barberId,
      reason
    );

    res.status(200).json(result);
  });

  /**
   * Get appointments by barber
   */
  public getByBarber = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { barberId } = req.params as { barberId: string };
    const { dateFrom, dateTo } = req.query;

    const result = await this.appointmentService.getAppointmentsByBarber(
      barberId,
      dateFrom as string,
      dateTo as string
    );

    res.status(200).json(result);
  });

  /**
   * Get appointments by client
   */
  public getByClient = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { clientId } = req.params as { clientId: string };
    const { status } = req.query;

    const result = await this.appointmentService.getAppointmentsByClient(
      clientId,
      status as AppointmentStatus
    );

    res.status(200).json(result);
  });

  /**
   * Get appointment statistics
   */
  public getStats = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { dateFrom, dateTo } = req.query;

    const result = await this.appointmentService.getAppointmentStats(
      dateFrom as string,
      dateTo as string
    );

    res.status(200).json(result);
  });

  /**
   * Get today's appointments
   */
  public getToday = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const result = await this.appointmentService.getAllAppointments(1, 100, {
      dateFrom: startOfDay.toISOString(),
      dateTo: endOfDay.toISOString(),
    });

    res.status(200).json(result);
  });

  /**
   * Get upcoming appointments
   */
  public getUpcoming = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const now = new Date();

    const result = await this.appointmentService.getAllAppointments(1, 100, {
      dateFrom: now.toISOString(),
      status: AppointmentStatus.CONFIRMED,
    });

    res.status(200).json(result);
  });

  /**
   * Get pending appointments
   */
  public getPending = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.appointmentService.getAllAppointments(1, 100, {
      status: AppointmentStatus.PENDING,
    });

    res.status(200).json(result);
  });

  /**
   * Mark appointment as in progress
   */
  public startAppointment = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.appointmentService.updateAppointment(id, {
      status: AppointmentStatus.IN_PROGRESS,
    });

    res.status(200).json(result);
  });

  /**
   * Complete appointment
   */
  public completeAppointment = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { notes } = req.body;

    const result = await this.appointmentService.updateAppointment(id, {
      status: AppointmentStatus.COMPLETED,
      completedAt: new Date().toISOString(),
      internalNotes: notes,
    });

    res.status(200).json(result);
  });

  /**
   * Get available time slots
   */
  public getAvailableSlots = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { date, serviceId, barberId } = req.query;

    if (!date) {
      throw new AppError('Date is required', 400, 'DATE_REQUIRED');
    }

    // This would implement logic to find available time slots
    // For now, return a placeholder response
    const availableSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
      '17:00', '17:30', '18:00', '18:30', '19:00'
    ];

    const result: ApiResponse<string[]> = {
      success: true,
      data: availableSlots,
      message: 'Horarios disponibles obtenidos exitosamente',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(result);
  });

  /**
   * Bulk update appointment status
   */
  public bulkUpdateStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { appointmentIds, status, reason } = req.body;

    if (!Array.isArray(appointmentIds) || appointmentIds.length === 0) {
      throw new AppError('Appointment IDs array is required', 400, 'INVALID_APPOINTMENT_IDS');
    }

    const results = [];

    for (const appointmentId of appointmentIds) {
      try {
        let result;
        switch (status) {
          case AppointmentStatus.CONFIRMED:
            result = await this.appointmentService.confirmAppointment(appointmentId, reason);
            break;
          case AppointmentStatus.CANCELLED:
            result = await this.appointmentService.cancelAppointment(appointmentId, reason || 'Cancelled by admin');
            break;
          case AppointmentStatus.COMPLETED:
            result = await this.appointmentService.updateAppointment(appointmentId, {
              status: AppointmentStatus.COMPLETED,
              completedAt: new Date().toISOString(),
            });
            break;
          default:
            result = await this.appointmentService.updateAppointment(appointmentId, { status });
        }
        results.push({ id: appointmentId, success: true, data: result.data });
      } catch (error: any) {
        results.push({
          id: appointmentId,
          success: false,
          error: error.message || 'Unknown error'
        });
      }
    }

    res.status(200).json({
      success: true,
      data: results,
      message: `Procesadas ${results.length} actualizaciones de citas`,
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * Get appointments for current user (barber or client)
   */
  public getMyAppointments = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId = (req as any).user?.id;
    const userRole = (req as any).user?.role;

    if (!userId) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    let result;

    if (userRole === 'BARBER') {
      result = await this.appointmentService.getAppointmentsByBarber(userId);
    } else {
      result = await this.appointmentService.getAppointmentsByClient(userId);
    }

    res.status(200).json(result);
  });

  /**
   * Get appointment history for client
   */
  public getClientHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { clientId } = req.params as { clientId: string };

    const result = await this.appointmentService.getAppointmentsByClient(
      clientId,
      AppointmentStatus.COMPLETED
    );

    res.status(200).json(result);
  });

  /**
   * Get barber schedule for a specific date
   */
  public getBarberSchedule = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { barberId } = req.params as { barberId: string };
    const { date } = req.query;

    if (!date) {
      throw new AppError('Date is required', 400, 'DATE_REQUIRED');
    }

    const startOfDay = new Date(date as string);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date as string);
    endOfDay.setHours(23, 59, 59, 999);

    const result = await this.appointmentService.getAppointmentsByBarber(
      barberId,
      startOfDay.toISOString(),
      endOfDay.toISOString()
    );

    res.status(200).json(result);
  });
}