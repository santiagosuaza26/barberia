/**
 * Appointment Service
 * Handles appointment management business logic
 */

import { prisma } from '@/config/database.config';
import { AppointmentStatus } from '@/models/enums/appointment-status.enum';
import { UserRole, UserStatus } from '@/models/enums/user-role.enum';
import { AppError } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import { emailService } from './email.service';

export interface AppointmentFilters {
  status?: AppointmentStatus;
  dateFrom?: string;
  dateTo?: string;
  barberId?: string;
  clientId?: string;
  search?: string;
}

export interface CreateAppointmentData {
  clientId: string;
  barberId?: string;
  serviceId: string;
  dateTime: string;
  notes?: string;
}

export interface UpdateAppointmentData {
  barberId?: string;
  serviceId?: string;
  dateTime?: string;
  status?: AppointmentStatus;
  notes?: string;
  internalNotes?: string;
  completedAt?: string;
}

export class AppointmentService {
  /**
   * Get all appointments with filters
   */
  public async getAllAppointments(
    page: number = 1,
    limit: number = 10,
    filters: AppointmentFilters = {}
  ): Promise<ApiResponse<any[]>> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};

      if (filters.status) {
        where.status = filters.status;
      }

      if (filters.dateFrom || filters.dateTo) {
        where.appointmentDate = {};
        if (filters.dateFrom) {
          where.appointmentDate.gte = new Date(filters.dateFrom);
        }
        if (filters.dateTo) {
          where.appointmentDate.lte = new Date(filters.dateTo);
        }
      }

      if (filters.barberId) {
        where.barberId = filters.barberId;
      }

      if (filters.clientId) {
        where.clientId = filters.clientId;
      }

      if (filters.search) {
        where.OR = [
          { client: { firstName: { contains: filters.search, mode: 'insensitive' } } },
          { client: { lastName: { contains: filters.search, mode: 'insensitive' } } },
          { barber: { firstName: { contains: filters.search, mode: 'insensitive' } } },
          { barber: { lastName: { contains: filters.search, mode: 'insensitive' } } },
          { service: { name: { contains: filters.search, mode: 'insensitive' } } },
        ];
      }

      // Get total count
      const total = await prisma.appointment.count({ where });

      // Get appointments
      const appointments = await prisma.appointment.findMany({
        where,
        include: {
          client: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              email: true,
            },
          },
          barber: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              category: true,
              duration: true,
              price: true,
            },
          },
        },
        orderBy: { appointmentDate: 'asc' },
        skip,
        take: limit,
      });

      return {
        success: true,
        data: appointments,
        message: 'Citas obtenidas exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving appointments', 500, 'APPOINTMENT_RETRIEVAL_ERROR');
    }
  }

  /**
   * Get appointment by ID
   */
  public async getAppointmentById(id: string): Promise<ApiResponse<any>> {
    try {
      const appointment = await prisma.appointment.findUnique({
        where: { id },
        include: {
          client: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              email: true,
            },
          },
          barber: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              category: true,
              duration: true,
              price: true,
            },
          },
        },
      });

      if (!appointment) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }

      return {
        success: true,
        data: appointment,
        message: 'Cita obtenida exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving appointment', 500, 'APPOINTMENT_RETRIEVAL_ERROR');
    }
  }

  /**
   * Create new appointment
   */
  public async createAppointment(appointmentData: CreateAppointmentData): Promise<ApiResponse<any>> {
    try {
      // Validate service exists and is active
      const service = await prisma.service.findUnique({
        where: { id: appointmentData.serviceId },
        select: { id: true, name: true, duration: true, price: true, isActive: true },
      });

      if (!service || !service.isActive) {
        throw new AppError('Service not found or inactive', 404, 'SERVICE_NOT_FOUND');
      }

      // Validate client exists and is active
      const client = await prisma.user.findUnique({
        where: { id: appointmentData.clientId },
        select: { id: true, firstName: true, lastName: true, status: true },
      });

      if (!client || client.status !== UserStatus.ACTIVE) {
        throw new AppError('Client not found or inactive', 404, 'CLIENT_NOT_FOUND');
      }

      // Validate barber if provided
      if (appointmentData.barberId) {
        const barber = await prisma.user.findUnique({
          where: { id: appointmentData.barberId },
          select: { id: true, firstName: true, lastName: true, role: true, status: true },
        });

        if (!barber || barber.role !== UserRole.BARBER || barber.status !== UserStatus.ACTIVE) {
          throw new AppError('Barber not found or inactive', 404, 'BARBER_NOT_FOUND');
        }
      }

      // Check for appointment conflicts
      const appointmentDate = new Date(appointmentData.dateTime);
      const endDate = new Date(appointmentDate.getTime() + service.duration * 60000);

      const conflictingAppointment = await prisma.appointment.findFirst({
        where: {
          OR: [
            appointmentData.barberId ? { barberId: appointmentData.barberId } : {},
            { clientId: appointmentData.clientId },
          ],
          appointmentDate: {
            gte: appointmentDate,
            lt: endDate,
          },
          status: {
            notIn: ['CANCELLED', 'COMPLETED'],
          },
        },
      });

      if (conflictingAppointment) {
        throw new AppError(
          'Conflicting appointment exists for this time slot',
          409,
          'APPOINTMENT_CONFLICT'
        );
      }

      // Create appointment
      const newAppointment = await prisma.appointment.create({
        data: {
          clientId: appointmentData.clientId,
          barberId: appointmentData.barberId,
          serviceId: appointmentData.serviceId,
          appointmentDate,
          duration: service.duration,
          price: service.price,
          notes: appointmentData.notes,
          status: AppointmentStatus.PENDING,
        },
        include: {
          client: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              email: true,
            },
          },
          barber: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              category: true,
              duration: true,
              price: true,
            },
          },
        },
      });

      // Send appointment confirmation email (don't fail creation if email fails)
      try {
        const clientName = `${newAppointment.client.firstName} ${newAppointment.client.lastName}`;
        const barberName = newAppointment.barber ?
          `${newAppointment.barber.firstName} ${newAppointment.barber.lastName}` :
          'Por asignar';

        await emailService.sendAppointmentConfirmation(
          newAppointment.client.email,
          {
            clientName,
            barberName,
            serviceName: newAppointment.service.name,
            scheduledDate: newAppointment.appointmentDate.toISOString(),
            appointmentId: newAppointment.id,
          }
        );

        console.log(`Appointment confirmation email sent to ${newAppointment.client.email}`);
      } catch (emailError) {
        console.error('Failed to send appointment confirmation email:', emailError);
        // Don't fail appointment creation if email fails
      }

      return {
        success: true,
        data: newAppointment,
        message: 'Cita creada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error creating appointment', 500, 'APPOINTMENT_CREATION_ERROR');
    }
  }

  /**
   * Update appointment
   */
  public async updateAppointment(id: string, updateData: UpdateAppointmentData): Promise<ApiResponse<any>> {
    try {
      // Check if appointment exists
      const existingAppointment = await prisma.appointment.findUnique({
        where: { id },
        select: {
          id: true,
          appointmentDate: true,
          duration: true,
          clientId: true,
          barberId: true,
          status: true,
        },
      });

      if (!existingAppointment) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }

      // Validate service if being updated
      if (updateData.serviceId) {
        const service = await prisma.service.findUnique({
          where: { id: updateData.serviceId },
          select: { id: true, duration: true, price: true, isActive: true },
        });

        if (!service || !service.isActive) {
          throw new AppError('Service not found or inactive', 404, 'SERVICE_NOT_FOUND');
        }

        // Update duration and price from service
        (updateData as any).duration = service.duration;
        (updateData as any).price = service.price;
      }

      // Validate barber if being updated
      if (updateData.barberId) {
        const barber = await prisma.user.findUnique({
          where: { id: updateData.barberId },
          select: { id: true, role: true, status: true },
        });

        if (!barber || barber.role !== 'BARBER' || barber.status !== 'ACTIVE') {
          throw new AppError('Barber not found or inactive', 404, 'BARBER_NOT_FOUND');
        }
      }

      // Check for conflicts if date/time is being updated
      if (updateData.dateTime) {
        const appointmentDate = new Date(updateData.dateTime);
        const duration = (updateData as any).duration || existingAppointment.duration;
        const endDate = new Date(appointmentDate.getTime() + duration * 60000);

        const conflictingAppointment = await prisma.appointment.findFirst({
          where: {
            id: { not: id },
            OR: [
              updateData.barberId ? { barberId: updateData.barberId } : { barberId: existingAppointment.barberId },
              { clientId: existingAppointment.clientId },
            ],
            appointmentDate: {
              gte: appointmentDate,
              lt: endDate,
            },
            status: {
              notIn: ['CANCELLED', 'COMPLETED'],
            },
          },
        });

        if (conflictingAppointment) {
          throw new AppError(
            'Conflicting appointment exists for this time slot',
            409,
            'APPOINTMENT_CONFLICT'
          );
        }
      }

      // Update appointment
      const updatedAppointment = await prisma.appointment.update({
        where: { id },
        data: {
          ...updateData,
          appointmentDate: updateData.dateTime ? new Date(updateData.dateTime) : undefined,
        },
        include: {
          client: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              email: true,
            },
          },
          barber: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              category: true,
              duration: true,
              price: true,
            },
          },
        },
      });

      return {
        success: true,
        data: updatedAppointment,
        message: 'Cita actualizada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error updating appointment', 500, 'APPOINTMENT_UPDATE_ERROR');
    }
  }

  /**
   * Delete appointment
   */
  public async deleteAppointment(id: string): Promise<ApiResponse<void>> {
    try {
      // Check if appointment exists
      const appointment = await prisma.appointment.findUnique({
        where: { id },
        select: { id: true, status: true, appointmentDate: true },
      });

      if (!appointment) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }

      // Check if appointment can be deleted (not too close to appointment time)
      const now = new Date();
      const appointmentTime = new Date(appointment.appointmentDate);
      const hoursUntilAppointment = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60);

      if (hoursUntilAppointment < 2) {
        throw new AppError(
          'Cannot delete appointment less than 2 hours before scheduled time',
          400,
          'APPOINTMENT_TOO_CLOSE'
        );
      }

      await prisma.appointment.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Cita eliminada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error deleting appointment', 500, 'APPOINTMENT_DELETE_ERROR');
    }
  }

  /**
   * Confirm appointment
   */
  public async confirmAppointment(id: string, notes?: string): Promise<ApiResponse<any>> {
    try {
      // Check if appointment exists
      const appointment = await prisma.appointment.findUnique({
        where: { id },
        select: { id: true, status: true, appointmentDate: true },
      });

      if (!appointment) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }

      if (appointment.status !== AppointmentStatus.PENDING) {
        throw new AppError(
          'Only pending appointments can be confirmed',
          400,
          'INVALID_APPOINTMENT_STATUS'
        );
      }

      // Update appointment status
      const confirmedAppointment = await prisma.appointment.update({
        where: { id },
        data: {
          status: AppointmentStatus.CONFIRMED,
          internalNotes: notes,
        },
        include: {
          client: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          barber: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              category: true,
              duration: true,
              price: true,
            },
          },
        },
      });

      return {
        success: true,
        data: confirmedAppointment,
        message: 'Cita confirmada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error confirming appointment', 500, 'APPOINTMENT_CONFIRMATION_ERROR');
    }
  }

  /**
   * Cancel appointment
   */
  public async cancelAppointment(id: string, reason: string): Promise<ApiResponse<any>> {
    try {
      // Check if appointment exists
      const appointment = await prisma.appointment.findUnique({
        where: { id },
        select: { id: true, status: true, appointmentDate: true, clientId: true },
      });

      if (!appointment) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }

      if (appointment.status === AppointmentStatus.CANCELLED) {
        throw new AppError('Appointment is already cancelled', 400, 'APPOINTMENT_ALREADY_CANCELLED');
      }

      if (appointment.status === AppointmentStatus.COMPLETED) {
        throw new AppError('Cannot cancel completed appointment', 400, 'APPOINTMENT_COMPLETED');
      }

      // Check if appointment can be cancelled (not too close to appointment time)
      const now = new Date();
      const appointmentTime = new Date(appointment.appointmentDate);
      const hoursUntilAppointment = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60);

      if (hoursUntilAppointment < 2) {
        throw new AppError(
          'Cannot cancel appointment less than 2 hours before scheduled time',
          400,
          'APPOINTMENT_TOO_CLOSE'
        );
      }

      // Update appointment status
      const cancelledAppointment = await prisma.appointment.update({
        where: { id },
        data: {
          status: AppointmentStatus.CANCELLED,
          cancelledAt: new Date(),
          cancellationReason: reason,
        },
        include: {
          client: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          barber: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              category: true,
              duration: true,
              price: true,
            },
          },
        },
      });

      return {
        success: true,
        data: cancelledAppointment,
        message: 'Cita cancelada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error cancelling appointment', 500, 'APPOINTMENT_CANCELLATION_ERROR');
    }
  }

  /**
   * Reschedule appointment
   */
  public async rescheduleAppointment(
    id: string,
    newDateTime: string,
    newBarberId?: string,
    reason?: string
  ): Promise<ApiResponse<any>> {
    try {
      // Check if appointment exists
      const appointment = await prisma.appointment.findUnique({
        where: { id },
        select: { id: true, status: true, appointmentDate: true, clientId: true, serviceId: true, barberId: true },
      });

      if (!appointment) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }

      if (appointment.status === AppointmentStatus.COMPLETED) {
        throw new AppError('Cannot reschedule completed appointment', 400, 'APPOINTMENT_COMPLETED');
      }

      if (appointment.status === AppointmentStatus.CANCELLED) {
        throw new AppError('Cannot reschedule cancelled appointment', 400, 'APPOINTMENT_CANCELLED');
      }

      // Get service duration for conflict checking
      const service = await prisma.service.findUnique({
        where: { id: appointment.serviceId },
        select: { duration: true },
      });

      if (!service) {
        throw new AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
      }

      // Validate new barber if provided
      if (newBarberId) {
        const barber = await prisma.user.findUnique({
          where: { id: newBarberId },
          select: { id: true, role: true, status: true },
        });

        if (!barber || barber.role !== 'BARBER' || barber.status !== 'ACTIVE') {
          throw new AppError('Barber not found or inactive', 404, 'BARBER_NOT_FOUND');
        }
      }

      // Check for conflicts with new time
      const appointmentDate = new Date(newDateTime);
      const endDate = new Date(appointmentDate.getTime() + service.duration * 60000);

      const conflictingAppointment = await prisma.appointment.findFirst({
        where: {
          id: { not: id },
          OR: [
            newBarberId ? { barberId: newBarberId } : { barberId: appointment.barberId },
            { clientId: appointment.clientId },
          ],
          appointmentDate: {
            gte: appointmentDate,
            lt: endDate,
          },
          status: {
            notIn: ['CANCELLED', 'COMPLETED'],
          },
        },
      });

      if (conflictingAppointment) {
        throw new AppError(
          'Conflicting appointment exists for this time slot',
          409,
          'APPOINTMENT_CONFLICT'
        );
      }

      // Update appointment
      const rescheduledAppointment = await prisma.appointment.update({
        where: { id },
        data: {
          appointmentDate,
          barberId: newBarberId,
          internalNotes: reason,
        },
        include: {
          client: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          barber: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              category: true,
              duration: true,
              price: true,
            },
          },
        },
      });

      return {
        success: true,
        data: rescheduledAppointment,
        message: 'Cita reagendada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error rescheduling appointment', 500, 'APPOINTMENT_RESCHEDULE_ERROR');
    }
  }

  /**
   * Get appointments by barber
   */
  public async getAppointmentsByBarber(
    barberId: string,
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<any[]>> {
    try {
      const where: any = { barberId };

      if (dateFrom || dateTo) {
        where.appointmentDate = {};
        if (dateFrom) {
          where.appointmentDate.gte = new Date(dateFrom);
        }
        if (dateTo) {
          where.appointmentDate.lte = new Date(dateTo);
        }
      }

      const appointments = await prisma.appointment.findMany({
        where,
        include: {
          client: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              email: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              category: true,
              duration: true,
              price: true,
            },
          },
        },
        orderBy: { appointmentDate: 'asc' },
      });

      return {
        success: true,
        data: appointments,
        message: 'Citas del barbero obtenidas exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving barber appointments', 500, 'BARBER_APPOINTMENTS_ERROR');
    }
  }

  /**
   * Get appointments by client
   */
  public async getAppointmentsByClient(
    clientId: string,
    status?: AppointmentStatus
  ): Promise<ApiResponse<any[]>> {
    try {
      const where: any = { clientId };

      if (status) {
        where.status = status;
      }

      const appointments = await prisma.appointment.findMany({
        where,
        include: {
          barber: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              category: true,
              duration: true,
              price: true,
            },
          },
        },
        orderBy: { appointmentDate: 'desc' },
      });

      return {
        success: true,
        data: appointments,
        message: 'Citas del cliente obtenidas exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving client appointments', 500, 'CLIENT_APPOINTMENTS_ERROR');
    }
  }

  /**
   * Get appointment statistics
   */
  public async getAppointmentStats(dateFrom?: string, dateTo?: string): Promise<ApiResponse<any>> {
    try {
      const where = dateFrom || dateTo ? {
        appointmentDate: {},
        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
        ...(dateTo ? { lte: new Date(dateTo) } : {}),
      } : {};

      const stats = await prisma.appointment.aggregate({
        where,
        _count: { id: true },
        _avg: { price: true },
        _sum: { price: true },
      });

      const statusStats = await prisma.appointment.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
      });

      return {
        success: true,
        data: {
          totalAppointments: stats._count.id,
          totalRevenue: stats._sum.price || 0,
          averagePrice: stats._avg.price || 0,
          statusBreakdown: statusStats.map((stat: any) => ({
            status: stat.status,
            count: stat._count.id,
          })),
        },
        message: 'Estadísticas de citas obtenidas exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error retrieving appointment statistics', 500, 'APPOINTMENT_STATS_ERROR');
    }
  }
}