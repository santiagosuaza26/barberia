import { AppointmentStatus } from '@/models/enums/appointment-status.enum';
export declare class CreateAppointmentDto {
    clientId: string;
    barberId?: string;
    serviceId: string;
    dateTime: string;
    notes?: string;
}
export declare class UpdateAppointmentDto {
    barberId?: string;
    serviceId?: string;
    dateTime?: string;
    status?: AppointmentStatus;
    notes?: string;
    internalNotes?: string;
    duration?: number;
    price?: number;
    completedAt?: string;
}
export declare class AppointmentParamsDto {
    id: string;
}
export declare class AppointmentQueryDto {
    status?: AppointmentStatus;
    dateFrom?: string;
    dateTo?: string;
    barberId?: string;
    clientId?: string;
}
export declare class ConfirmAppointmentDto {
    notes?: string;
}
export declare class CancelAppointmentDto {
    reason: string;
    notes?: string;
}
export declare class RescheduleAppointmentDto {
    dateTime: string;
    barberId?: string;
    reason?: string;
}
export declare class AppointmentFiltersDto {
    status?: AppointmentStatus;
    dateFrom?: string;
    dateTo?: string;
    barberId?: string;
    clientId?: string;
    search?: string;
}
export declare class BulkAppointmentActionDto {
    appointmentIds: string[];
    status: AppointmentStatus;
    reason?: string;
}
export declare class AppointmentAvailabilityDto {
    date: string;
    serviceId?: string;
    barberId?: string;
}
//# sourceMappingURL=appointment.dto.d.ts.map