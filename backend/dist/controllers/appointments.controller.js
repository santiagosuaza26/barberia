"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentController = void 0;
const appointment_service_1 = require("@/services/appointment.service");
const error_middleware_1 = require("@/middleware/error.middleware");
const appointment_status_enum_1 = require("@/models/enums/appointment-status.enum");
class AppointmentController {
    appointmentService;
    constructor() {
        this.appointmentService = new appointment_service_1.AppointmentService();
    }
    getAll = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const query = req.query;
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 10;
        const filters = {
            status: query.status,
            dateFrom: query.dateFrom,
            dateTo: query.dateTo,
            barberId: query.barberId,
            clientId: query.clientId,
            search: query.search,
        };
        const result = await this.appointmentService.getAllAppointments(page, limit, filters);
        res.status(200).json(result);
    });
    getById = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.appointmentService.getAppointmentById(id);
        res.status(200).json(result);
    });
    create = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const appointmentData = req.body;
        const result = await this.appointmentService.createAppointment({
            clientId: appointmentData.clientId,
            barberId: appointmentData.barberId,
            serviceId: appointmentData.serviceId,
            dateTime: appointmentData.dateTime,
            notes: appointmentData.notes,
        });
        res.status(201).json(result);
    });
    update = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const updateData = req.body;
        const result = await this.appointmentService.updateAppointment(id, updateData);
        res.status(200).json(result);
    });
    delete = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.appointmentService.deleteAppointment(id);
        res.status(200).json(result);
    });
    confirm = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { notes } = req.body;
        const result = await this.appointmentService.confirmAppointment(id, notes);
        res.status(200).json(result);
    });
    cancel = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { reason } = req.body;
        const result = await this.appointmentService.cancelAppointment(id, reason);
        res.status(200).json(result);
    });
    reschedule = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { dateTime, barberId, reason } = req.body;
        const result = await this.appointmentService.rescheduleAppointment(id, dateTime, barberId, reason);
        res.status(200).json(result);
    });
    getByBarber = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { barberId } = req.params;
        const { dateFrom, dateTo } = req.query;
        const result = await this.appointmentService.getAppointmentsByBarber(barberId, dateFrom, dateTo);
        res.status(200).json(result);
    });
    getByClient = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { clientId } = req.params;
        const { status } = req.query;
        const result = await this.appointmentService.getAppointmentsByClient(clientId, status);
        res.status(200).json(result);
    });
    getStats = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { dateFrom, dateTo } = req.query;
        const result = await this.appointmentService.getAppointmentStats(dateFrom, dateTo);
        res.status(200).json(result);
    });
    getToday = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        const result = await this.appointmentService.getAllAppointments(1, 100, {
            dateFrom: startOfDay.toISOString(),
            dateTo: endOfDay.toISOString(),
        });
        res.status(200).json(result);
    });
    getUpcoming = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const now = new Date();
        const result = await this.appointmentService.getAllAppointments(1, 100, {
            dateFrom: now.toISOString(),
            status: appointment_status_enum_1.AppointmentStatus.CONFIRMED,
        });
        res.status(200).json(result);
    });
    getPending = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.appointmentService.getAllAppointments(1, 100, {
            status: appointment_status_enum_1.AppointmentStatus.PENDING,
        });
        res.status(200).json(result);
    });
    startAppointment = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.appointmentService.updateAppointment(id, {
            status: appointment_status_enum_1.AppointmentStatus.IN_PROGRESS,
        });
        res.status(200).json(result);
    });
    completeAppointment = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { notes } = req.body;
        const result = await this.appointmentService.updateAppointment(id, {
            status: appointment_status_enum_1.AppointmentStatus.COMPLETED,
            completedAt: new Date().toISOString(),
            internalNotes: notes,
        });
        res.status(200).json(result);
    });
    getAvailableSlots = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { date, serviceId, barberId } = req.query;
        if (!date) {
            throw new error_middleware_1.AppError('Date is required', 400, 'DATE_REQUIRED');
        }
        const availableSlots = [
            '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
            '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
            '17:00', '17:30', '18:00', '18:30', '19:00'
        ];
        const result = {
            success: true,
            data: availableSlots,
            message: 'Horarios disponibles obtenidos exitosamente',
            timestamp: new Date().toISOString(),
        };
        res.status(200).json(result);
    });
    bulkUpdateStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { appointmentIds, status, reason } = req.body;
        if (!Array.isArray(appointmentIds) || appointmentIds.length === 0) {
            throw new error_middleware_1.AppError('Appointment IDs array is required', 400, 'INVALID_APPOINTMENT_IDS');
        }
        const results = [];
        for (const appointmentId of appointmentIds) {
            try {
                let result;
                switch (status) {
                    case appointment_status_enum_1.AppointmentStatus.CONFIRMED:
                        result = await this.appointmentService.confirmAppointment(appointmentId, reason);
                        break;
                    case appointment_status_enum_1.AppointmentStatus.CANCELLED:
                        result = await this.appointmentService.cancelAppointment(appointmentId, reason || 'Cancelled by admin');
                        break;
                    case appointment_status_enum_1.AppointmentStatus.COMPLETED:
                        result = await this.appointmentService.updateAppointment(appointmentId, {
                            status: appointment_status_enum_1.AppointmentStatus.COMPLETED,
                            completedAt: new Date().toISOString(),
                        });
                        break;
                    default:
                        result = await this.appointmentService.updateAppointment(appointmentId, { status });
                }
                results.push({ id: appointmentId, success: true, data: result.data });
            }
            catch (error) {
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
    getMyAppointments = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const userId = req.user?.id;
        const userRole = req.user?.role;
        if (!userId) {
            throw new error_middleware_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        let result;
        if (userRole === 'BARBER') {
            result = await this.appointmentService.getAppointmentsByBarber(userId);
        }
        else {
            result = await this.appointmentService.getAppointmentsByClient(userId);
        }
        res.status(200).json(result);
    });
    getClientHistory = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { clientId } = req.params;
        const result = await this.appointmentService.getAppointmentsByClient(clientId, appointment_status_enum_1.AppointmentStatus.COMPLETED);
        res.status(200).json(result);
    });
    getBarberSchedule = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { barberId } = req.params;
        const { date } = req.query;
        if (!date) {
            throw new error_middleware_1.AppError('Date is required', 400, 'DATE_REQUIRED');
        }
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        const result = await this.appointmentService.getAppointmentsByBarber(barberId, startOfDay.toISOString(), endOfDay.toISOString());
        res.status(200).json(result);
    });
}
exports.AppointmentController = AppointmentController;
//# sourceMappingURL=appointments.controller.js.map