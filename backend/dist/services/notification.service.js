"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const database_config_1 = require("@/config/database.config");
const appointment_status_enum_1 = require("@/models/enums/appointment-status.enum");
const email_service_1 = require("./email.service");
const error_middleware_1 = require("@/middleware/error.middleware");
class NotificationService {
    static instance;
    constructor() { }
    static getInstance() {
        if (!NotificationService.instance) {
            NotificationService.instance = new NotificationService();
        }
        return NotificationService.instance;
    }
    async sendAppointmentReminders() {
        try {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 0, 0, 0);
            const endOfTomorrow = new Date(tomorrow);
            endOfTomorrow.setHours(23, 59, 59, 999);
            const upcomingAppointments = await database_config_1.prisma.appointment.findMany({
                where: {
                    appointmentDate: {
                        gte: tomorrow,
                        lte: endOfTomorrow,
                    },
                    status: appointment_status_enum_1.AppointmentStatus.CONFIRMED,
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
            for (const appointment of upcomingAppointments) {
                try {
                    const clientName = `${appointment.client.firstName} ${appointment.client.lastName}`;
                    const barberName = appointment.barber ?
                        `${appointment.barber.firstName} ${appointment.barber.lastName}` :
                        'Por asignar';
                    await email_service_1.emailService.sendAppointmentReminder(appointment.client.email, {
                        clientName,
                        barberName,
                        serviceName: appointment.service.name,
                        scheduledDate: appointment.appointmentDate.toISOString(),
                        appointmentId: appointment.id,
                    });
                    sent++;
                    console.log(`Reminder sent for appointment ${appointment.id} to ${appointment.client.email}`);
                }
                catch (error) {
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
        }
        catch (error) {
            console.error('Error sending appointment reminders:', error);
            throw new error_middleware_1.AppError('Error sending appointment reminders', 500, 'REMINDER_ERROR');
        }
    }
    async sendAppointmentStatusNotification(appointmentId, newStatus, reason) {
        try {
            const appointment = await database_config_1.prisma.appointment.findUnique({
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
                throw new error_middleware_1.AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
            }
            switch (newStatus) {
                case appointment_status_enum_1.AppointmentStatus.CONFIRMED:
                    await this.sendAppointmentConfirmationNotification(appointment);
                    break;
                case appointment_status_enum_1.AppointmentStatus.CANCELLED:
                    await this.sendAppointmentCancellationNotification(appointment, reason);
                    break;
                case appointment_status_enum_1.AppointmentStatus.COMPLETED:
                    await this.sendAppointmentCompletionNotification(appointment);
                    break;
                default:
                    break;
            }
            return {
                success: true,
                message: 'Notificación de cambio de estado enviada',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            console.error('Error sending status notification:', error);
            throw new error_middleware_1.AppError('Error sending status notification', 500, 'STATUS_NOTIFICATION_ERROR');
        }
    }
    async sendAppointmentConfirmationNotification(appointment) {
        const clientName = `${appointment.client.firstName} ${appointment.client.lastName}`;
        const barberName = appointment.barber ?
            `${appointment.barber.firstName} ${appointment.barber.lastName}` :
            'Por asignar';
        await email_service_1.emailService.sendAppointmentConfirmation(appointment.client.email, {
            clientName,
            barberName,
            serviceName: appointment.service.name,
            scheduledDate: appointment.appointmentDate.toISOString(),
            appointmentId: appointment.id,
        });
    }
    async sendAppointmentCancellationNotification(appointment, reason) {
        const clientName = `${appointment.client.firstName} ${appointment.client.lastName}`;
        const barberName = appointment.barber ?
            `${appointment.barber.firstName} ${appointment.barber.lastName}` :
            'Por asignar';
        await email_service_1.emailService.sendEmail({
            to: appointment.client.email,
            template: 'appointment-confirmation',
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
    async sendAppointmentCompletionNotification(appointment) {
        const clientName = `${appointment.client.firstName} ${appointment.client.lastName}`;
        const barberName = appointment.barber ?
            `${appointment.barber.firstName} ${appointment.barber.lastName}` :
            'Por asignar';
        await email_service_1.emailService.sendEmail({
            to: appointment.client.email,
            template: 'appointment-confirmation',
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
    async sendBulkNotification(userIds, subject, message, templateData) {
        try {
            const users = await database_config_1.prisma.user.findMany({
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
            for (const user of users) {
                try {
                    await email_service_1.emailService.sendEmail({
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
                }
                catch (error) {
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
        }
        catch (error) {
            console.error('Error sending bulk notifications:', error);
            throw new error_middleware_1.AppError('Error sending bulk notifications', 500, 'BULK_NOTIFICATION_ERROR');
        }
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = NotificationService.getInstance();
//# sourceMappingURL=notification.service.js.map