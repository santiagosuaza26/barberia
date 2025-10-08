import nodemailer from 'nodemailer';
import { emailConfig as config } from '../types/global.types';
declare class EmailConfig {
    private static instance;
    private transporter;
    private constructor();
    static getInstance(): EmailConfig;
    getTransporter(): nodemailer.Transporter;
    verifyConnection(): Promise<boolean>;
    getConfig(): config;
}
export declare const emailConfig: EmailConfig;
export {};
//# sourceMappingURL=email.config.d.ts.map