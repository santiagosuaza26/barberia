"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentService = void 0;
const database_config_1 = require("@/config/database.config");
const appointment_status_enum_1 = require("@/models/enums/appointment-status.enum");
const user_role_enum_1 = require("@/models/enums/user-role.enum");
const error_middleware_1 = require("@/middleware/error.middleware");
const email_service_1 = require("./email.service");
class AppointmentService {
    async getAllAppointments(page = 1, limit = 10, filters = {}) {
        try {
            const skip = (page - 1) * limit;
            const where = {};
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
            const total = await database_config_1.prisma.appointment.count({ where });
            const appointments = await database_config_1.prisma.appointment.findMany({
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
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving appointments', 500, 'APPOINTMENT_RETRIEVAL_ERROR');
        }
    }
    async getAppointmentById(id) {
        try {
            const appointment = await database_config_1.prisma.appointment.findUnique({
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
                throw new error_middleware_1.AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
            }
            return {
                success: true,
                data: appointment,
                message: 'Cita obtenida exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving appointment', 500, 'APPOINTMENT_RETRIEVAL_ERROR');
        }
    }
    async createAppointment(appointmentData) {
        try {
            const service = await database_config_1.prisma.service.findUnique({
                where: { id: appointmentData.serviceId },
                select: { id: true, name: true, duration: true, price: true, isActive: true },
            });
            if (!service || !service.isActive) {
                throw new error_middleware_1.AppError('Service not found or inactive', 404, 'SERVICE_NOT_FOUND');
            }
            const client = await database_config_1.prisma.user.findUnique({
                where: { id: appointmentData.clientId },
                select: { id: true, firstName: true, lastName: true, status: true },
            });
            if (!client || client.status !== user_role_enum_1.UserStatus.ACTIVE) {
                throw new error_middleware_1.AppError('Client not found or inactive', 404, 'CLIENT_NOT_FOUND');
            }
            if (appointmentData.barberId) {
                const barber = await database_config_1.prisma.user.findUnique({
                    where: { id: appointmentData.barberId },
                    select: { id: true, firstName: true, lastName: true, role: true, status: true },
                });
                if (!barber || barber.role !== user_role_enum_1.UserRole.BARBER || barber.status !== user_role_enum_1.UserStatus.ACTIVE) {
                    throw new error_middleware_1.AppError('Barber not found or inactive', 404, 'BARBER_NOT_FOUND');
                }
            }
            const appointmentDate = new Date(appointmentData.dateTime);
            const endDate = new Date(appointmentDate.getTime() + service.duration * 60000);
            const conflictingAppointment = await database_config_1.prisma.appointment.findFirst({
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
                throw new error_middleware_1.AppError('Conflicting appointment exists for this time slot', 409, 'APPOINTMENT_CONFLICT');
            }
            const newAppointment = await database_config_1.prisma.appointment.create({
                data: {
                    clientId: appointmentData.clientId,
                    barberId: appointmentData.barberId,
                    serviceId: appointmentData.serviceId,
                    appointmentDate,
                    duration: service.duration,
                    price: service.price,
                    notes: appointmentData.notes,
                    status: appointment_status_enum_1.AppointmentStatus.PENDING,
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
            try {
                const clientName = `${newAppointment.client.firstName} ${newAppointment.client.lastName}`;
                const barberName = newAppointment.barber ?
                    `${newAppointment.barber.firstName} ${newAppointment.barber.lastName}` :
                    'Por asignar';
                await email_service_1.emailService.sendAppointmentConfirmation(newAppointment.client.email, {
                    clientName,
                    barberName,
                    serviceName: newAppointment.service.name,
                    scheduledDate: newAppointment.appointmentDate.toISOString(),
                    appointmentId: newAppointment.id,
                });
                console.log(`Appointment confirmation email sent to ${newAppointment.client.email}`);
            }
            catch (emailError) {
                console.error('Failed to send appointment confirmation email:', emailError);
            }
            return {
                success: true,
                data: newAppointment,
                message: 'Cita creada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error creating appointment', 500, 'APPOINTMENT_CREATION_ERROR');
        }
    }
    async updateAppointment(id, updateData) {
        try {
            const existingAppointment = await database_config_1.prisma.appointment.findUnique({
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
                throw new error_middleware_1.AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
            }
            if (updateData.serviceId) {
                const service = await database_config_1.prisma.service.findUnique({
                    where: { id: updateData.serviceId },
                    select: { id: true, duration: true, price: true, isActive: true },
                });
                if (!service || !service.isActive) {
                    throw new error_middleware_1.AppError('Service not found or inactive', 404, 'SERVICE_NOT_FOUND');
                }
                updateData.duration = service.duration;
                updateData.price = service.price;
            }
            if (updateData.barberId) {
                const barber = await database_config_1.prisma.user.findUnique({
                    where: { id: updateData.barberId },
                    select: { id: true, role: true, status: true },
                });
                if (!barber || barber.role !== 'BARBER' || barber.status !== 'ACTIVE') {
                    throw new error_middleware_1.AppError('Barber not found or inactive', 404, 'BARBER_NOT_FOUND');
                }
            }
            if (updateData.dateTime) {
                const appointmentDate = new Date(updateData.dateTime);
                const duration = updateData.duration || existingAppointment.duration;
                const endDate = new Date(appointmentDate.getTime() + duration * 60000);
                const conflictingAppointment = await database_config_1.prisma.appointment.findFirst({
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
                    throw new error_middleware_1.AppError('Conflicting appointment exists for this time slot', 409, 'APPOINTMENT_CONFLICT');
                }
            }
            const updatedAppointment = await database_config_1.prisma.appointment.update({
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
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error updating appointment', 500, 'APPOINTMENT_UPDATE_ERROR');
        }
    }
    async deleteAppointment(id) {
        try {
            const appointment = await database_config_1.prisma.appointment.findUnique({
                where: { id },
                select: { id: true, status: true, appointmentDate: true },
            });
            if (!appointment) {
                throw new error_middleware_1.AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
            }
            const now = new Date();
            const appointmentTime = new Date(appointment.appointmentDate);
            const hoursUntilAppointment = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60);
            if (hoursUntilAppointment < 2) {
                throw new error_middleware_1.AppError('Cannot delete appointment less than 2 hours before scheduled time', 400, 'APPOINTMENT_TOO_CLOSE');
            }
            await database_config_1.prisma.appointment.delete({
                where: { id },
            });
            return {
                success: true,
                message: 'Cita eliminada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error deleting appointment', 500, 'APPOINTMENT_DELETE_ERROR');
        }
    }
    async confirmAppointment(id, notes) {
        try {
            const appointment = await database_config_1.prisma.appointment.findUnique({
                where: { id },
                select: { id: true, status: true, appointmentDate: true },
            });
            if (!appointment) {
                throw new error_middleware_1.AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
            }
            if (appointment.status !== appointment_status_enum_1.AppointmentStatus.PENDING) {
                throw new error_middleware_1.AppError('Only pending appointments can be confirmed', 400, 'INVALID_APPOINTMENT_STATUS');
            }
            const confirmedAppointment = await database_config_1.prisma.appointment.update({
                where: { id },
                data: {
                    status: appointment_status_enum_1.AppointmentStatus.CONFIRMED,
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
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error confirming appointment', 500, 'APPOINTMENT_CONFIRMATION_ERROR');
        }
    }
    async cancelAppointment(id, reason) {
        try {
            const appointment = await database_config_1.prisma.appointment.findUnique({
                where: { id },
                select: { id: true, status: true, appointmentDate: true, clientId: true },
            });
            if (!appointment) {
                throw new error_middleware_1.AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
            }
            if (appointment.status === appointment_status_enum_1.AppointmentStatus.CANCELLED) {
                throw new error_middleware_1.AppError('Appointment is already cancelled', 400, 'APPOINTMENT_ALREADY_CANCELLED');
            }
            if (appointment.status === appointment_status_enum_1.AppointmentStatus.COMPLETED) {
                throw new error_middleware_1.AppError('Cannot cancel completed appointment', 400, 'APPOINTMENT_COMPLETED');
            }
            const now = new Date();
            const appointmentTime = new Date(appointment.appointmentDate);
            const hoursUntilAppointment = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60);
            if (hoursUntilAppointment < 2) {
                throw new error_middleware_1.AppError('Cannot cancel appointment less than 2 hours before scheduled time', 400, 'APPOINTMENT_TOO_CLOSE');
            }
            const cancelledAppointment = await database_config_1.prisma.appointment.update({
                where: { id },
                data: {
                    status: appointment_status_enum_1.AppointmentStatus.CANCELLED,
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
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error cancelling appointment', 500, 'APPOINTMENT_CANCELLATION_ERROR');
        }
    }
    async rescheduleAppointment(id, newDateTime, newBarberId, reason) {
        try {
            const appointment = await database_config_1.prisma.appointment.findUnique({
                where: { id },
                select: { id: true, status: true, appointmentDate: true, clientId: true, serviceId: true, barberId: true },
            });
            if (!appointment) {
                throw new error_middleware_1.AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
            }
            if (appointment.status === appointment_status_enum_1.AppointmentStatus.COMPLETED) {
                throw new error_middleware_1.AppError('Cannot reschedule completed appointment', 400, 'APPOINTMENT_COMPLETED');
            }
            if (appointment.status === appointment_status_enum_1.AppointmentStatus.CANCELLED) {
                throw new error_middleware_1.AppError('Cannot reschedule cancelled appointment', 400, 'APPOINTMENT_CANCELLED');
            }
            const service = await database_config_1.prisma.service.findUnique({
                where: { id: appointment.serviceId },
                select: { duration: true },
            });
            if (!service) {
                throw new error_middleware_1.AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
            }
            if (newBarberId) {
                const barber = await database_config_1.prisma.user.findUnique({
                    where: { id: newBarberId },
                    select: { id: true, role: true, status: true },
                });
                if (!barber || barber.role !== 'BARBER' || barber.status !== 'ACTIVE') {
                    throw new error_middleware_1.AppError('Barber not found or inactive', 404, 'BARBER_NOT_FOUND');
                }
            }
            const appointmentDate = new Date(newDateTime);
            const endDate = new Date(appointmentDate.getTime() + service.duration * 60000);
            const conflictingAppointment = await database_config_1.prisma.appointment.findFirst({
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
                throw new error_middleware_1.AppError('Conflicting appointment exists for this time slot', 409, 'APPOINTMENT_CONFLICT');
            }
            const rescheduledAppointment = await database_config_1.prisma.appointment.update({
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
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error rescheduling appointment', 500, 'APPOINTMENT_RESCHEDULE_ERROR');
        }
    }
    async getAppointmentsByBarber(barberId, dateFrom, dateTo) {
        try {
            const where = { barberId };
            if (dateFrom || dateTo) {
                where.appointmentDate = {};
                if (dateFrom) {
                    where.appointmentDate.gte = new Date(dateFrom);
                }
                if (dateTo) {
                    where.appointmentDate.lte = new Date(dateTo);
                }
            }
            const appointments = await database_config_1.prisma.appointment.findMany({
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
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving barber appointments', 500, 'BARBER_APPOINTMENTS_ERROR');
        }
    }
    async getAppointmentsByClient(clientId, status) {
        try {
            const where = { clientId };
            if (status) {
                where.status = status;
            }
            const appointments = await database_config_1.prisma.appointment.findMany({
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
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving client appointments', 500, 'CLIENT_APPOINTMENTS_ERROR');
        }
    }
    async getAppointmentStats(dateFrom, dateTo) {
        try {
            const where = dateFrom || dateTo ? {
                appointmentDate: {},
                ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                ...(dateTo ? { lte: new Date(dateTo) } : {}),
            } : {};
            const stats = await database_config_1.prisma.appointment.aggregate({
                where,
                _count: { id: true },
                _avg: { price: true },
                _sum: { price: true },
            });
            const statusStats = await database_config_1.prisma.appointment.groupBy({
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
                    statusBreakdown: statusStats.map((stat) => ({
                        status: stat.status,
                        count: stat._count.id,
                    })),
                },
                message: 'Estadísticas de citas obtenidas exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving appointment statistics', 500, 'APPOINTMENT_STATS_ERROR');
        }
    }
}
exports.AppointmentService = AppointmentService;
//# sourceMappingURL=appointment.service.js.map