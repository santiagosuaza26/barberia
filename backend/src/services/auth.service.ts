/**
 * Authentication Service
 * Handles authentication business logic
 */

import { prisma } from '@/config/database.config';
import { PasswordUtils } from '@/utils/password.utils';
import { JWTUtils, JWTPayload } from '@/utils/jwt.utils';
import { UserRole, UserStatus } from '@/models/enums/user-role.enum';
import { AppError } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import { emailService } from './email.service';

export interface AuthResult {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    avatarUrl?: string;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

export interface PasswordResetResult {
  success: boolean;
  message: string;
}

export class AuthService {
  /**
   * Register new user
   */
  public async register(userData: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    document?: string;
    password: string;
    role?: UserRole;
  }): Promise<ApiResponse<{ userId: string }>> {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            { email: userData.email },
            ...(userData.document ? [{ document: userData.document }] : []),
          ],
        },
      });

      if (existingUser) {
        throw new AppError(
          'User with this email or document already exists',
          409,
          'USER_EXISTS'
        );
      }

      // Validate password strength
      const passwordValidation = PasswordUtils.validatePasswordPolicy(userData.password);
      if (!passwordValidation.isValid) {
        throw new AppError(
          `Password does not meet requirements: ${passwordValidation.errors.join(', ')}`,
          400,
          'WEAK_PASSWORD'
        );
      }

      // Hash password
      const hashedPassword = await PasswordUtils.hashPassword(userData.password);

      // Create user
      const newUser = await prisma.user.create({
        data: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          phone: userData.phone,
          document: userData.document,
          passwordHash: hashedPassword,
          role: userData.role || UserRole.CLIENT,
          status: UserStatus.ACTIVE,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          status: true,
        },
      });

      // Send welcome email (don't fail registration if email fails)
      try {
        await emailService.sendWelcomeEmail(newUser.email, newUser.firstName);
        console.log(`Welcome email sent to ${newUser.email}`);
      } catch (emailError) {
        console.error('Failed to send welcome email:', emailError);
        // Don't fail registration if email fails
      }

      return {
        success: true,
        data: { userId: newUser.id },
        message: 'Usuario registrado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error registering user', 500, 'REGISTRATION_ERROR');
    }
  }

  /**
   * Authenticate user login
   */
  public async login(email: string, password: string): Promise<ApiResponse<AuthResult>> {
    try {
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          passwordHash: true,
          role: true,
          status: true,
          avatarUrl: true,
          lastLogin: true,
        },
      });

      if (!user) {
        throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
      }

      // Check if account is active
      if (user.status !== UserStatus.ACTIVE) {
        throw new AppError('Account is not active', 401, 'ACCOUNT_INACTIVE');
      }

      // Verify password
      const isPasswordValid = await PasswordUtils.verifyPassword(password, user.passwordHash);
      if (!isPasswordValid) {
        throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });

      // Generate tokens
      const tokenPayload = {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      };

      const tokens = JWTUtils.generateTokenPair(tokenPayload);

      const result: AuthResult = {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role as UserRole,
          status: user.status as UserStatus,
          avatarUrl: user.avatarUrl || undefined,
        },
        tokens,
      };

      return {
        success: true,
        data: result,
        message: 'Inicio de sesión exitoso',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error during login', 500, 'LOGIN_ERROR');
    }
  }

  /**
   * Refresh access token
   */
  public async refreshToken(refreshToken: string): Promise<ApiResponse<{ accessToken: string; expiresIn: number }>> {
    try {
      // Verify refresh token
      const decoded = JWTUtils.verifyRefreshToken(refreshToken);

      // Get user data
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          status: true,
        },
      });

      if (!user || user.status !== UserStatus.ACTIVE) {
        throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
      }

      // Generate new access token
      const tokenPayload = {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      };

      const accessToken = JWTUtils.generateAccessToken(tokenPayload);
      const expiresIn = 24 * 60 * 60; // 24 hours in seconds

      return {
        success: true,
        data: { accessToken, expiresIn },
        message: 'Token refrescado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error refreshing token', 500, 'REFRESH_ERROR');
    }
  }

  /**
   * Change user password
   */
  public async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<ApiResponse<void>> {
    try {
      // Get current user
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { passwordHash: true },
      });

      if (!user) {
        throw new AppError('User not found', 404, 'USER_NOT_FOUND');
      }

      // Verify current password
      const isCurrentPasswordValid = await PasswordUtils.verifyPassword(currentPassword, user.passwordHash);
      if (!isCurrentPasswordValid) {
        throw new AppError('Current password is incorrect', 400, 'INVALID_CURRENT_PASSWORD');
      }

      // Validate new password
      const passwordValidation = PasswordUtils.validatePasswordPolicy(newPassword);
      if (!passwordValidation.isValid) {
        throw new AppError(
          `New password does not meet requirements: ${passwordValidation.errors.join(', ')}`,
          400,
          'WEAK_NEW_PASSWORD'
        );
      }

      // Hash new password
      const hashedNewPassword = await PasswordUtils.hashPassword(newPassword);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: hashedNewPassword },
      });

      return {
        success: true,
        message: 'Contraseña cambiada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error changing password', 500, 'CHANGE_PASSWORD_ERROR');
    }
  }

  /**
   * Initiate password reset process
   */
  public async initiatePasswordReset(email: string): Promise<ApiResponse<{ resetToken: string }>> {
    try {
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true, firstName: true, email: true, status: true },
      });

      if (!user) {
        // Don't reveal if email exists or not for security
        return {
          success: true,
          message: 'Si el correo existe, recibirás un email con instrucciones',
          timestamp: new Date().toISOString(),
        };
      }

      if (user.status !== UserStatus.ACTIVE) {
        throw new AppError('Account is not active', 401, 'ACCOUNT_INACTIVE');
      }

      // Generate reset token
      const resetToken = JWTUtils.generatePasswordResetToken(email);

      // Send password reset email
      try {
        await emailService.sendPasswordResetEmail(email, resetToken, user.firstName);
        console.log(`Password reset email sent to ${email}`);
      } catch (emailError) {
        console.error('Failed to send password reset email:', emailError);
        // Don't reveal email sending failures for security
      }

      return {
        success: true,
        message: 'Si el correo existe, recibirás un email con instrucciones para restablecer tu contraseña',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error initiating password reset', 500, 'PASSWORD_RESET_ERROR');
    }
  }

  /**
   * Reset password with token
   */
  public async resetPassword(token: string, newPassword: string): Promise<ApiResponse<void>> {
    try {
      // Verify reset token
      const tokenValidation = JWTUtils.verifyPasswordResetToken(token);
      if (!tokenValidation.valid) {
        throw new AppError('Invalid or expired reset token', 400, 'INVALID_RESET_TOKEN');
      }

      // Validate new password
      const passwordValidation = PasswordUtils.validatePasswordPolicy(newPassword);
      if (!passwordValidation.isValid) {
        throw new AppError(
          `New password does not meet requirements: ${passwordValidation.errors.join(', ')}`,
          400,
          'WEAK_NEW_PASSWORD'
        );
      }

      // Hash new password
      const hashedPassword = await PasswordUtils.hashPassword(newPassword);

      // Update user password
      await prisma.user.update({
        where: { email: tokenValidation.email },
        data: { passwordHash: hashedPassword },
      });

      return {
        success: true,
        message: 'Contraseña restablecida exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error resetting password', 500, 'RESET_PASSWORD_ERROR');
    }
  }

  /**
   * Verify JWT token
   */
  public async verifyToken(token: string): Promise<ApiResponse<JWTPayload>> {
    try {
      const decoded = JWTUtils.verifyAccessToken(token);

      // Check if user still exists and is active
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: { id: true, status: true },
      });

      if (!user || user.status !== UserStatus.ACTIVE) {
        throw new AppError('Invalid token', 401, 'INVALID_TOKEN');
      }

      return {
        success: true,
        data: decoded,
        message: 'Token válido',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error verifying token', 500, 'TOKEN_VERIFICATION_ERROR');
    }
  }

  /**
   * Logout user (mainly for token blacklisting in future)
   */
  public async logout(token: string): Promise<ApiResponse<void>> {
    try {
      // For now, just return success
      // In the future, you might want to implement token blacklisting
      return {
        success: true,
        message: 'Sesión cerrada exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new AppError('Error during logout', 500, 'LOGOUT_ERROR');
    }
  }
}