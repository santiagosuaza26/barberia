import { AppointmentStatus } from '@/models/enums/appointment-status.enum';
import { ApiResponse } from '@/types/global.types';
export declare class NotificationService {
    private static instance;
    private constructor();
    static getInstance(): NotificationService;
    sendAppointmentReminders(): Promise<ApiResponse<{
        sent: number;
        failed: number;
    }>>;
    sendAppointmentStatusNotification(appointmentId: string, newStatus: AppointmentStatus, reason?: string): Promise<ApiResponse<void>>;
    private sendAppointmentConfirmationNotification;
    private sendAppointmentCancellationNotification;
    private sendAppointmentCompletionNotification;
    sendBulkNotification(userIds: string[], subject: string, message: string, templateData?: Record<string, any>): Promise<ApiResponse<{
        sent: number;
        failed: number;
    }>>;
}
export declare const notificationService: NotificationService;
//# sourceMappingURL=notification.service.d.ts.map