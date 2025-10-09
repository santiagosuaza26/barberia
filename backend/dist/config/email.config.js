"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailConfig = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
class EmailConfig {
    static instance;
    transporter;
    constructor() {
        this.transporter = nodemailer_1.default.createTransport({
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
    static getInstance() {
        if (!EmailConfig.instance) {
            EmailConfig.instance = new EmailConfig();
        }
        return EmailConfig.instance;
    }
    getTransporter() {
        return this.transporter;
    }
    async verifyConnection() {
        try {
            await this.transporter.verify();
            return true;
        }
        catch (error) {
            console.error('Email service connection failed:', error);
            return false;
        }
    }
    getConfig() {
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
exports.emailConfig = EmailConfig.getInstance();
//# sourceMappingURL=email.config.js.map