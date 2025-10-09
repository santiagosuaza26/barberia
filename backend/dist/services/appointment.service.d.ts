import { AppointmentStatus } from '@/models/enums/appointment-status.enum';
import { ApiResponse } from '@/types/global.types';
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
export declare class AppointmentService {
    getAllAppointments(page?: number, limit?: number, filters?: AppointmentFilters): Promise<ApiResponse<any[]>>;
    getAppointmentById(id: string): Promise<ApiResponse<any>>;
    createAppointment(appointmentData: CreateAppointmentData): Promise<ApiResponse<any>>;
    updateAppointment(id: string, updateData: UpdateAppointmentData): Promise<ApiResponse<any>>;
    deleteAppointment(id: string): Promise<ApiResponse<void>>;
    confirmAppointment(id: string, notes?: string): Promise<ApiResponse<any>>;
    cancelAppointment(id: string, reason: string): Promise<ApiResponse<any>>;
    rescheduleAppointment(id: string, newDateTime: string, newBarberId?: string, reason?: string): Promise<ApiResponse<any>>;
    getAppointmentsByBarber(barberId: string, dateFrom?: string, dateTo?: string): Promise<ApiResponse<any[]>>;
    getAppointmentsByClient(clientId: string, status?: AppointmentStatus): Promise<ApiResponse<any[]>>;
    getAppointmentStats(dateFrom?: string, dateTo?: string): Promise<ApiResponse<any>>;
}
//# sourceMappingURL=appointment.service.d.ts.map