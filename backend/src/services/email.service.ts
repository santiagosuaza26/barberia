/**
 * Email Service
 * Handles email notifications for the application
 */

import { emailConfig } from '@/config/email.config';
import { AppError } from '@/middleware/error.middleware';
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

export class EmailService {
  private static instance: EmailService;

  private constructor() {}

  public static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService();
    }
    return EmailService.instance;
  }

  /**
   * Send email using template
   */
  public async sendEmail(emailData: EmailData): Promise<ApiResponse<void>> {
    try {
      const transporter = emailConfig.getTransporter();
      const config = emailConfig.getConfig();

      // Get template
      const template = this.getTemplate(emailData.template, emailData.variables);

      // Email options
      const mailOptions = {
        from: `"${config.from.name}" <${config.from.email}>`,
        to: emailData.to,
        subject: template.subject,
        html: template.html,
        text: template.text,
        attachments: emailData.attachments || [],
      };

      // Send email
      const result = await transporter.sendMail(mailOptions);

      console.log(`Email sent successfully to ${emailData.to}: ${result.messageId}`);

      return {
        success: true,
        message: 'Email enviado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error sending email:', error);
      throw new AppError('Error sending email', 500, 'EMAIL_SEND_ERROR');
    }
  }

  /**
   * Send welcome email to new user
   */
  public async sendWelcomeEmail(email: string, firstName: string): Promise<ApiResponse<void>> {
    return this.sendEmail({
      to: email,
      template: 'welcome',
      variables: { firstName },
    });
  }

  /**
   * Send appointment confirmation email
   */
  public async sendAppointmentConfirmation(
    email: string,
    appointmentData: {
      clientName: string;
      barberName: string;
      serviceName: string;
      scheduledDate: string;
      appointmentId: string;
    }
  ): Promise<ApiResponse<void>> {
    return this.sendEmail({
      to: email,
      template: 'appointment-confirmation',
      variables: appointmentData,
    });
  }

  /**
   * Send appointment reminder email
   */
  public async sendAppointmentReminder(
    email: string,
    appointmentData: {
      clientName: string;
      barberName: string;
      serviceName: string;
      scheduledDate: string;
      appointmentId: string;
    }
  ): Promise<ApiResponse<void>> {
    return this.sendEmail({
      to: email,
      template: 'appointment-reminder',
      variables: appointmentData,
    });
  }

  /**
   * Send password reset email
   */
  public async sendPasswordResetEmail(
    email: string,
    resetToken: string,
    firstName: string
  ): Promise<ApiResponse<void>> {
    return this.sendEmail({
      to: email,
      template: 'password-reset',
      variables: {
        firstName,
        resetToken,
        resetUrl: `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`,
      },
    });
  }

  /**
   * Get email template with variable substitution
   */
  private getTemplate(templateName: string, variables?: Record<string, any>): EmailTemplate {
    const config = emailConfig.getConfig();
    const templateConfig = config.templates[templateName as keyof typeof config.templates];

    if (!templateConfig) {
      throw new AppError(`Template ${templateName} not found`, 400, 'TEMPLATE_NOT_FOUND');
    }

    // For now, return basic templates
    // In a real application, you would load these from files or database
    const templates: Record<string, EmailTemplate> = {
      welcome: {
        subject: templateConfig.subject,
        html: this.getWelcomeTemplate(variables),
        text: this.getWelcomeTemplateText(variables),
      },
      'appointment-confirmation': {
        subject: templateConfig.subject,
        html: this.getAppointmentConfirmationTemplate(variables),
        text: this.getAppointmentConfirmationTemplateText(variables),
      },
      'appointment-reminder': {
        subject: templateConfig.subject,
        html: this.getAppointmentReminderTemplate(variables),
        text: this.getAppointmentReminderTemplateText(variables),
      },
      'password-reset': {
        subject: templateConfig.subject,
        html: this.getPasswordResetTemplate(variables),
        text: this.getPasswordResetTemplateText(variables),
      },
    };

    return templates[templateName] || templates.welcome || {
      subject: 'BarberConnect',
      html: '<p>Email template not found</p>',
      text: 'Email template not found',
    };
  }

  /**
   * Welcome email template
   */
  private getWelcomeTemplate(variables?: Record<string, any>): string {
    const firstName = variables?.firstName || 'Usuario';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Bienvenido a BarberConnect</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; }
            .content { padding: 30px; background-color: #f8f9fa; }
            .button { display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>¡Bienvenido a BarberConnect!</h1>
            </div>
            <div class="content">
              <h2>Hola ${firstName},</h2>
              <p>¡Gracias por registrarte en BarberConnect! Tu cuenta ha sido creada exitosamente.</p>
              <p>Ahora puedes:</p>
              <ul>
                <li>Explorar nuestros servicios de barbería</li>
                <li>Reservar citas con nuestros barberos profesionales</li>
                <li>Gestionar tu perfil y preferencias</li>
                <li>Recibir recordatorios de tus citas</li>
              </ul>
              <a href="${process.env.FRONTEND_URL}" class="button">Comenzar ahora</a>
            </div>
            <div class="footer">
              <p>Este es un mensaje automático, por favor no responda directamente.</p>
              <p>&copy; 2024 BarberConnect. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getWelcomeTemplateText(variables?: Record<string, any>): string {
    const firstName = variables?.firstName || 'Usuario';

    return `
      ¡Bienvenido a BarberConnect!

      Hola ${firstName},

      ¡Gracias por registrarte en BarberConnect! Tu cuenta ha sido creada exitosamente.

      Ahora puedes:
      - Explorar nuestros servicios de barbería
      - Reservar citas con nuestros barberos profesionales
      - Gestionar tu perfil y preferencias
      - Recibir recordatorios de tus citas

      Visita: ${process.env.FRONTEND_URL}

      Este es un mensaje automático, por favor no responda directamente.
      © 2024 BarberConnect. Todos los derechos reservados.
    `;
  }

  /**
   * Appointment confirmation email template
   */
  private getAppointmentConfirmationTemplate(variables?: Record<string, any>): string {
    const { clientName, barberName, serviceName, scheduledDate, appointmentId } = variables || {};

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Confirmación de Cita - BarberConnect</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #059669; color: white; padding: 20px; text-align: center; }
            .content { padding: 30px; background-color: #f8f9fa; }
            .details { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .button { display: inline-block; background-color: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Cita Confirmada</h1>
            </div>
            <div class="content">
              <h2>Hola ${clientName},</h2>
              <p>¡Tu cita ha sido confirmada exitosamente!</p>

              <div class="details">
                <h3>Detalles de la cita:</h3>
                <p><strong>Servicio:</strong> ${serviceName}</p>
                <p><strong>Barbero:</strong> ${barberName}</p>
                <p><strong>Fecha y hora:</strong> ${new Date(scheduledDate).toLocaleString('es-CO')}</p>
                <p><strong>ID de cita:</strong> ${appointmentId}</p>
              </div>

              <p>Te esperamos en nuestra barbería. Si necesitas cambiar o cancelar tu cita, puedes hacerlo desde tu panel de usuario.</p>
              <a href="${process.env.FRONTEND_URL}/appointments" class="button">Ver mis citas</a>
            </div>
            <div class="footer">
              <p>Este es un mensaje automático, por favor no responda directamente.</p>
              <p>&copy; 2024 BarberConnect. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getAppointmentConfirmationTemplateText(variables?: Record<string, any>): string {
    const { clientName, barberName, serviceName, scheduledDate, appointmentId } = variables || {};

    return `
      CITA CONFIRMADA - BarberConnect

      Hola ${clientName},

      ¡Tu cita ha sido confirmada exitosamente!

      Detalles de la cita:
      - Servicio: ${serviceName}
      - Barbero: ${barberName}
      - Fecha y hora: ${new Date(scheduledDate).toLocaleString('es-CO')}
      - ID de cita: ${appointmentId}

      Te esperamos en nuestra barbería. Si necesitas cambiar o cancelar tu cita, puedes hacerlo desde tu panel de usuario.

      Visita: ${process.env.FRONTEND_URL}/appointments

      Este es un mensaje automático, por favor no responda directamente.
      © 2024 BarberConnect. Todos los derechos reservados.
    `;
  }

  /**
   * Appointment reminder email template
   */
  private getAppointmentReminderTemplate(variables?: Record<string, any>): string {
    const { clientName, barberName, serviceName, scheduledDate, appointmentId } = variables || {};

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Recordatorio de Cita - BarberConnect</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #f59e0b; color: white; padding: 20px; text-align: center; }
            .content { padding: 30px; background-color: #f8f9fa; }
            .details { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .button { display: inline-block; background-color: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⏰ Recordatorio de Cita</h1>
            </div>
            <div class="content">
              <h2>Hola ${clientName},</h2>
              <p>Te recordamos que tienes una cita programada para mañana.</p>

              <div class="details">
                <h3>Detalles de la cita:</h3>
                <p><strong>Servicio:</strong> ${serviceName}</p>
                <p><strong>Barbero:</strong> ${barberName}</p>
                <p><strong>Fecha y hora:</strong> ${new Date(scheduledDate).toLocaleString('es-CO')}</p>
                <p><strong>ID de cita:</strong> ${appointmentId}</p>
              </div>

              <p>Si necesitas cambiar la hora o cancelar tu cita, por favor hazlo con al menos 2 horas de anticipación.</p>
              <a href="${process.env.FRONTEND_URL}/appointments" class="button">Gestionar cita</a>
            </div>
            <div class="footer">
              <p>Este es un mensaje automático, por favor no responda directamente.</p>
              <p>&copy; 2024 BarberConnect. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getAppointmentReminderTemplateText(variables?: Record<string, any>): string {
    const { clientName, barberName, serviceName, scheduledDate, appointmentId } = variables || {};

    return `
      RECORDATORIO DE CITA - BarberConnect

      Hola ${clientName},

      Te recordamos que tienes una cita programada para mañana.

      Detalles de la cita:
      - Servicio: ${serviceName}
      - Barbero: ${barberName}
      - Fecha y hora: ${new Date(scheduledDate).toLocaleString('es-CO')}
      - ID de cita: ${appointmentId}

      Si necesitas cambiar la hora o cancelar tu cita, por favor hazlo con al menos 2 horas de anticipación.

      Visita: ${process.env.FRONTEND_URL}/appointments

      Este es un mensaje automático, por favor no responda directamente.
      © 2024 BarberConnect. Todos los derechos reservados.
    `;
  }

  /**
   * Password reset email template
   */
  private getPasswordResetTemplate(variables?: Record<string, any>): string {
    const { firstName, resetUrl } = variables || {};

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Recuperación de Contraseña - BarberConnect</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #dc2626; color: white; padding: 20px; text-align: center; }
            .content { padding: 30px; background-color: #f8f9fa; }
            .button { display: inline-block; background-color: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .warning { background-color: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Recuperación de Contraseña</h1>
            </div>
            <div class="content">
              <h2>Hola ${firstName},</h2>
              <p>Has solicitado restablecer tu contraseña en BarberConnect.</p>

              <p>Para continuar con el proceso, haz clic en el siguiente botón:</p>
              <a href="${resetUrl}" class="button">Restablecer contraseña</a>

              <div class="warning">
                <p><strong>Importante:</strong></p>
                <p>Este enlace expirará en 1 hora por razones de seguridad.</p>
                <p>Si no solicitaste este cambio, ignora este mensaje.</p>
              </div>

              <p>Si el botón no funciona, copia y pega el siguiente enlace en tu navegador:</p>
              <p>${resetUrl}</p>
            </div>
            <div class="footer">
              <p>Este es un mensaje automático, por favor no responda directamente.</p>
              <p>&copy; 2024 BarberConnect. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getPasswordResetTemplateText(variables?: Record<string, any>): string {
    const { firstName, resetUrl } = variables || {};

    return `
      RECUPERACIÓN DE CONTRASEÑA - BarberConnect

      Hola ${firstName},

      Has solicitado restablecer tu contraseña en BarberConnect.

      Para continuar con el proceso, copia y pega el siguiente enlace en tu navegador:
      ${resetUrl}

      Importante:
      - Este enlace expirará en 1 hora por razones de seguridad.
      - Si no solicitaste este cambio, ignora este mensaje.

      Este es un mensaje automático, por favor no responda directamente.
      © 2024 BarberConnect. Todos los derechos reservados.
    `;
  }
}

export const emailService = EmailService.getInstance();