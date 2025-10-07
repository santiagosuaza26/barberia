/**
 * Email Configuration
 * Email service setup using Nodemailer
 */

import nodemailer from 'nodemailer';
import { emailConfig as config } from '@/types/global.types';

class EmailConfig {
  private static instance: EmailConfig;
  private transporter: nodemailer.Transporter;

  private constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  public static getInstance(): EmailConfig {
    if (!EmailConfig.instance) {
      EmailConfig.instance = new EmailConfig();
    }
    return EmailConfig.instance;
  }

  public getTransporter(): nodemailer.Transporter {
    return this.transporter;
  }

  public async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Email service connection failed:', error);
      return false;
    }
  }

  public getConfig(): config {
    return {
      from: {
        name: process.env.EMAIL_FROM_NAME || 'BarberConnect',
        email: process.env.EMAIL_FROM_EMAIL || 'noreply@barberconnect.com',
      },
      templates: {
        welcome: {
          subject: 'Bienvenido a BarberConnect',
          template: 'welcome',
        },
        appointmentConfirmation: {
          subject: 'Confirmación de Cita - BarberConnect',
          template: 'appointment-confirmation',
        },
        appointmentReminder: {
          subject: 'Recordatorio de Cita - BarberConnect',
          template: 'appointment-reminder',
        },
        passwordReset: {
          subject: 'Recuperación de Contraseña - BarberConnect',
          template: 'password-reset',
        },
      },
    };
  }
}

export const emailConfig = EmailConfig.getInstance();