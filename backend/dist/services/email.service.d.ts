import { ApiResponse } from '@/types/global.types';
export interface EmailTemplate {
    subject: string;
    html: string;
    text: string;
}
export interface EmailData {
    to: string;
    template: string;
    variables?: Record<string, any>;
    attachments?: Array<{
        filename: string;
        content: Buffer | string;
        contentType?: string;
    }>;
}
export declare class EmailService {
    private static instance;
    private constructor();
    static getInstance(): EmailService;
    sendEmail(emailData: EmailData): Promise<ApiResponse<void>>;
    sendWelcomeEmail(email: string, firstName: string): Promise<ApiResponse<void>>;
    sendAppointmentConfirmation(email: string, appointmentData: {
        clientName: string;
        barberName: string;
        serviceName: string;
        scheduledDate: string;
        appointmentId: string;
    }): Promise<ApiResponse<void>>;
    sendAppointmentReminder(email: string, appointmentData: {
        clientName: string;
        barberName: string;
        serviceName: string;
        scheduledDate: string;
        appointmentId: string;
    }): Promise<ApiResponse<void>>;
    sendPasswordResetEmail(email: string, resetToken: string, firstName: string): Promise<ApiResponse<void>>;
    private getTemplate;
    private getWelcomeTemplate;
    private getWelcomeTemplateText;
    private getAppointmentConfirmationTemplate;
    private getAppointmentConfirmationTemplateText;
    private getAppointmentReminderTemplate;
    private getAppointmentReminderTemplateText;
    private getPasswordResetTemplate;
    private getPasswordResetTemplateText;
}
export declare const emailService: EmailService;
//# sourceMappingURL=email.service.d.ts.map