/**
 * Password Utility Functions
 * Handles password hashing, validation, and security operations
 */

import bcrypt from 'bcrypt';
import { securityConfig } from '@/config/security.config';

export class PasswordUtils {
  private static readonly ROUNDS = securityConfig.password.bcryptRounds;

  /**
   * Hash password using bcrypt
   */
  public static async hashPassword(password: string): Promise<string> {
    try {
      const salt = await bcrypt.genSalt(this.ROUNDS);
      return await bcrypt.hash(password, salt);
    } catch (error) {
      throw new Error('Error hashing password');
    }
  }

  /**
   * Verify password against hash
   */
  public static async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      throw new Error('Error verifying password');
    }
  }

  /**
   * Validate password strength
   */
  public static validatePasswordStrength(password: string): {
    isValid: boolean;
    score: number;
    feedback: string[];
    strength: 'very-weak' | 'weak' | 'medium' | 'strong' | 'very-strong';
  } {
    const feedback: string[] = [];
    let score = 0;

    // Length check
    if (password.length < 8) {
      feedback.push('La contraseña debe tener al menos 8 caracteres');
    } else if (password.length >= 8) {
      score += 1;
    }

    if (password.length >= 12) {
      score += 1;
    }

    // Character variety checks
    if (!/[a-z]/.test(password)) {
      feedback.push('Debe contener al menos una letra minúscula');
    } else {
      score += 1;
    }

    if (!/[A-Z]/.test(password)) {
      feedback.push('Debe contener al menos una letra mayúscula');
    } else {
      score += 1;
    }

    if (!/[0-9]/.test(password)) {
      feedback.push('Debe contener al menos un número');
    } else {
      score += 1;
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      feedback.push('Debe contener al menos un carácter especial');
    } else {
      score += 1;
    }

    // Common patterns check
    if (/(.)\1{2,}/.test(password)) {
      feedback.push('No debe contener caracteres repetidos');
      score -= 1;
    }

    if (/123456|password|qwerty|abc123/i.test(password)) {
      feedback.push('No debe contener patrones comunes');
      score -= 1;
    }

    // Determine strength
    let strength: 'very-weak' | 'weak' | 'medium' | 'strong' | 'very-strong';
    if (score <= 2) {
      strength = 'very-weak';
    } else if (score <= 3) {
      strength = 'weak';
    } else if (score <= 4) {
      strength = 'medium';
    } else if (score <= 5) {
      strength = 'strong';
    } else {
      strength = 'very-strong';
    }

    return {
      isValid: score >= 4 && feedback.length === 0,
      score,
      feedback,
      strength,
    };
  }

  /**
   * Generate secure random password
   */
  public static generateSecurePassword(length: number = 12): string {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    const allChars = lowercase + uppercase + numbers + symbols;

    let password = '';

    // Ensure at least one character from each category
    password += this.getRandomChar(lowercase);
    password += this.getRandomChar(uppercase);
    password += this.getRandomChar(numbers);
    password += this.getRandomChar(symbols);

    // Fill remaining length with random characters
    for (let i = 4; i < length; i++) {
      password += this.getRandomChar(allChars);
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  /**
   * Check if password is compromised (basic check)
   */
  public static isPasswordCompromised(password: string): boolean {
    // Basic check for common passwords
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome', 'monkey'
    ];

    return commonPasswords.includes(password.toLowerCase());
  }

  /**
   * Get random character from string
   */
  private static getRandomChar(chars: string): string {
    return chars.charAt(Math.floor(Math.random() * chars.length));
  }

  /**
   * Validate password policy
   */
  public static validatePasswordPolicy(password: string): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    const config = securityConfig.password;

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