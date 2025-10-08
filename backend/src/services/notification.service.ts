/**
 * Notification Service
 * Handles automated notifications and reminders
 */

import { prisma } from '@/config/database.config';
import { AppointmentStatus } from '@/models/enums/appointment-status.enum';
import { emailService } from './email.service';
import { AppError } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';

export class NotificationService {
  private static instance: NotificationService;

  private constructor() {}

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Send appointment reminders for upcoming appointments
   * This method should be called periodically (e.g., daily) by a scheduler
   */
  public async sendAppointmentReminders(): Promise<ApiResponse<{ sent: number; failed: number }>> {
    try {
      // Get appointments for tomorrow that are confirmed
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const endOfTomorrow = new Date(tomorrow);
      endOfTomorrow.setHours(23, 59, 59, 999);

      const upcomingAppointments = await prisma.appointment.findMany({
        where: {
          appointmentDate: {
            gte: tomorrow,
            lte: endOfTomorrow,
          },
          status: AppointmentStatus.CONFIRMED,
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

      let sent = 0;
      let failed = 0;

      // Send reminder emails
      for (const appointment of upcomingAppointments) {
        try {
          const clientName = `${appointment.client.firstName} ${appointment.client.lastName}`;
          const barberName = appointment.barber ?
            `${appointment.barber.firstName} ${appointment.barber.lastName}` :
            'Por asignar';

          await emailService.sendAppointmentReminder(
            appointment.client.email,
            {
              clientName,
              barberName,
              serviceName: appointment.service.name,
              scheduledDate: appointment.appointmentDate.toISOString(),
              appointmentId: appointment.id,
            }
          );

          sent++;
          console.log(`Reminder sent for appointment ${appointment.id} to ${appointment.client.email}`);
        } catch (error) {
          failed++;
          console.error(`Failed to send reminder for appointment ${appointment.id}:`, error);
        }
      }

      return {
        success: true,
        data: { sent, failed },
        message: `Recordatorios enviados: ${sent}, fallidos: ${failed}`,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error sending appointment reminders:', error);
      throw new AppError('Error sending appointment reminders', 500, 'REMINDER_ERROR');
    }
  }

  /**
   * Send notification when appointment status changes
   */
  public async sendAppointmentStatusNotification(
    appointmentId: string,
    newStatus: AppointmentStatus,
    reason?: string
  ): Promise<ApiResponse<void>> {
    try {
      const appointment = await prisma.appointment.findUnique({
        where: { id: appointmentId },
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

      if (!appointment) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }

      // Send different notifications based on status
      switch (newStatus) {
        case AppointmentStatus.CONFIRMED:
          await this.sendAppointmentConfirmationNotification(appointment);
          break;
        case AppointmentStatus.CANCELLED:
          await this.sendAppointmentCancellationNotification(appointment, reason);
          break;
        case AppointmentStatus.COMPLETED:
          await this.sendAppointmentCompletionNotification(appointment);
          break;
        default:
          // No notification for other status changes
          break;
      }

      return {
        success: true,
        message: 'Notificación de cambio de estado enviada',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      console.error('Error sending status notification:', error);
      throw new AppError('Error sending status notification', 500, 'STATUS_NOTIFICATION_ERROR');
    }
  }

  /**
   * Send appointment confirmation notification
   */
  private async sendAppointmentConfirmationNotification(appointment: any): Promise<void> {
    const clientName = `${appointment.client.firstName} ${appointment.client.lastName}`;
    const barberName = appointment.barber ?
      `${appointment.barber.firstName} ${appointment.barber.lastName}` :
      'Por asignar';

    await emailService.sendAppointmentConfirmation(
      appointment.client.email,
      {
        clientName,
        barberName,
        serviceName: appointment.service.name,
        scheduledDate: appointment.appointmentDate.toISOString(),
        appointmentId: appointment.id,
      }
    );
  }

  /**
   * Send appointment cancellation notification
   */
  private async sendAppointmentCancellationNotification(appointment: any, reason?: string): Promise<void> {
    // For now, we'll use the same confirmation template but with a note about cancellation
    // In a real application, you might want a separate cancellation template

    const clientName = `${appointment.client.firstName} ${appointment.client.lastName}`;
    const barberName = appointment.barber ?
      `${appointment.barber.firstName} ${appointment.barber.lastName}` :
      'Por asignar';

    await emailService.sendEmail({
      to: appointment.client.email,
      template: 'appointment-confirmation', // Reuse template for now
      variables: {
        clientName,
        barberName,
        serviceName: appointment.service.name,
        scheduledDate: appointment.appointmentDate.toISOString(),
        appointmentId: appointment.id,
        isCancellation: true,
        cancellationReason: reason,
      },
    });
  }

  /**
   * Send appointment completion notification
   */
  private async sendAppointmentCompletionNotification(appointment: any): Promise<void> {
    // For now, we'll use the same confirmation template but with a note about completion
    // In a real application, you might want a separate completion template

    const clientName = `${appointment.client.firstName} ${appointment.client.lastName}`;
    const barberName = appointment.barber ?
      `${appointment.barber.firstName} ${appointment.barber.lastName}` :
      'Por asignar';

    await emailService.sendEmail({
      to: appointment.client.email,
      template: 'appointment-confirmation', // Reuse template for now
      variables: {
        clientName,
        barberName,
        serviceName: appointment.service.name,
        scheduledDate: appointment.appointment.appointmentDate.toISOString(),
        appointmentId: appointment.id,
        isCompletion: true,
      },
    });
  }

  /**
   * Send bulk notifications (for marketing, announcements, etc.)
   */
  public async sendBulkNotification(
    userIds: string[],
    subject: string,
    message: string,
    templateData?: Record<string, any>
  ): Promise<ApiResponse<{ sent: number; failed: number }>> {
    try {
      // Get users by IDs
      const users = await prisma.user.findMany({
        where: {
          id: { in: userIds },
          status: 'ACTIVE',
        },
        select: {
          id: true,
          firstName: true,
          email: true,
        },
      });

      let sent = 0;
      let failed = 0;

      // Send emails to each user
      for (const user of users) {
        try {
          await emailService.sendEmail({
            to: user.email,
            template: 'custom',
            variables: {
              firstName: user.firstName,
              subject,
              message,
              ...templateData,
            },
          });

          sent++;
          console.log(`Bulk notification sent to ${user.email}`);
        } catch (error) {
          failed++;
          console.error(`Failed to send bulk notification to ${user.email}:`, error);
        }
      }

      return {
        success: true,
        data: { sent, failed },
        message: `Notificaciones masivas enviadas: ${sent}, fallidas: ${failed}`,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error sending bulk notifications:', error);
      throw new AppError('Error sending bulk notifications', 500, 'BULK_NOTIFICATION_ERROR');
    }
  }
}

export const notificationService = NotificationService.getInstance();