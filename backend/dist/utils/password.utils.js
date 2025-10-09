"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordUtils = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const security_config_1 = require("@/config/security.config");
class PasswordUtils {
    static ROUNDS = security_config_1.securityConfig.password.bcryptRounds;
    static async hashPassword(password) {
        try {
            const salt = await bcrypt_1.default.genSalt(this.ROUNDS);
            return await bcrypt_1.default.hash(password, salt);
        }
        catch (error) {
            throw new Error('Error hashing password');
        }
    }
    static async verifyPassword(password, hash) {
        try {
            return await bcrypt_1.default.compare(password, hash);
        }
        catch (error) {
            throw new Error('Error verifying password');
        }
    }
    static validatePasswordStrength(password) {
        const feedback = [];
        let score = 0;
        if (password.length < 8) {
            feedback.push('La contraseña debe tener al menos 8 caracteres');
        }
        else if (password.length >= 8) {
            score += 1;
        }
        if (password.length >= 12) {
            score += 1;
        }
        if (!/[a-z]/.test(password)) {
            feedback.push('Debe contener al menos una letra minúscula');
        }
        else {
            score += 1;
        }
        if (!/[A-Z]/.test(password)) {
            feedback.push('Debe contener al menos una letra mayúscula');
        }
        else {
            score += 1;
        }
        if (!/[0-9]/.test(password)) {
            feedback.push('Debe contener al menos un número');
        }
        else {
            score += 1;
        }
        if (!/[^A-Za-z0-9]/.test(password)) {
            feedback.push('Debe contener al menos un carácter especial');
        }
        else {
            score += 1;
        }
        if (/(.)\1{2,}/.test(password)) {
            feedback.push('No debe contener caracteres repetidos');
            score -= 1;
        }
        if (/123456|password|qwerty|abc123/i.test(password)) {
            feedback.push('No debe contener patrones comunes');
            score -= 1;
        }
        let strength;
        if (score <= 2) {
            strength = 'very-weak';
        }
        else if (score <= 3) {
            strength = 'weak';
        }
        else if (score <= 4) {
            strength = 'medium';
        }
        else if (score <= 5) {
            strength = 'strong';
        }
        else {
            strength = 'very-strong';
        }
        return {
            isValid: score >= 4 && feedback.length === 0,
            score,
            feedback,
            strength,
        };
    }
    static generateSecurePassword(length = 12) {
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        const allChars = lowercase + uppercase + numbers + symbols;
        let password = '';
        password += this.getRandomChar(lowercase);
        password += this.getRandomChar(uppercase);
        password += this.getRandomChar(numbers);
        password += this.getRandomChar(symbols);
        for (let i = 4; i < length; i++) {
            password += this.getRandomChar(allChars);
        }
        return password.split('').sort(() => Math.random() - 0.5).join('');
    }
    static isPasswordCompromised(password) {
        const commonPasswords = [
            'password', '123456', '123456789', 'qwerty', 'abc123',
            'password123', 'admin', 'letmein', 'welcome', 'monkey'
        ];
        return commonPasswords.includes(password.toLowerCase());
    }
    static getRandomChar(chars) {
        return chars.charAt(Math.floor(Math.random() * chars.length));
    }
    static validatePasswordPolicy(password) {
        const errors = [];
        const config = security_config_1.securityConfig.password;
        if (password.length < config.minLength) {
            errors.push(`La contraseña debe tener al menos ${config.minLength} caracteres`);
        }
        if (config.requireUppercase && !/[A-Z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una letra mayúscula');
        }
        if (config.requireLowercase && !/[a-z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una letra minúscula');
        }
        if (config.requireNumbers && !/[0-9]/.test(password)) {
            errors.push('La contraseña debe contener al menos un número');
        }
        if (config.requireSpecialChars && !/[^A-Za-z0-9]/.test(password)) {
            errors.push('La contraseña debe contener al menos un carácter especial');
        }
        if (this.isPasswordCompromised(password)) {
            errors.push('La contraseña es demasiado común y no es segura');
        }
        return {
            isValid: errors.length === 0,
            errors,
        };
    }
}
exports.PasswordUtils = PasswordUtils;
//# sourceMappingURL=password.utils.js.map