/**
 * Authentication Controller
 * Handles HTTP requests for authentication operations
 */

import { Request, Response, NextFunction } from 'express';
import { AuthService } from '@/services/auth.service';
import { JWTUtils } from '@/utils/jwt.utils';
import { AppError, asyncHandler } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import {
  LoginDto,
  RegisterDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ChangePasswordDto,
  RefreshTokenDto,
} from '@/models/dto/auth.dto';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  /**
   * User login
   */
  public login = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const loginData: LoginDto = req.body;

    const result = await this.authService.login(loginData.email, loginData.password);

    res.status(200).json(result);
  });

  /**
   * User registration
   */
  public register = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const registerData: RegisterDto = req.body;

    // Validate password confirmation
    if (registerData.password !== registerData.confirmPassword) {
      throw new AppError('Las contraseñas no coinciden', 400, 'PASSWORD_MISMATCH');
    }

    const result = await this.authService.register({
      firstName: registerData.firstName,
      lastName: registerData.lastName,
      email: registerData.email,
      phone: registerData.phone,
      document: registerData.document,
      password: registerData.password,
      role: registerData.role,
    });

    res.status(201).json(result);
  });

  /**
   * User logout
   */
  public logout = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    const token = JWTUtils.extractTokenFromHeader(authHeader || '');

    if (!token) {
      throw new AppError('Token not provided', 401, 'TOKEN_MISSING');
    }

    const result = await this.authService.logout(token);

    res.status(200).json(result);
  });

  /**
   * Refresh access token
   */
  public refreshToken = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const refreshData: RefreshTokenDto = req.body;

    const result = await this.authService.refreshToken(refreshData.refreshToken);

    res.status(200).json(result);
  });

  /**
   * Forgot password - initiate reset process
   */
  public forgotPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const forgotData: ForgotPasswordDto = req.body;

    const result = await this.authService.initiatePasswordReset(forgotData.email);

    res.status(200).json(result);
  });

  /**
   * Reset password with token
   */
  public resetPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const resetData: ResetPasswordDto = req.body;

    // Validate password confirmation
    if (resetData.password !== resetData.confirmPassword) {
      throw new AppError('Las contraseñas no coinciden', 400, 'PASSWORD_MISMATCH');
    }

    const result = await this.authService.resetPassword(resetData.token, resetData.password);

    res.status(200).json(result);
  });

  /**
   * Verify JWT token
   */
  public verifyToken = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    const token = JWTUtils.extractTokenFromHeader(authHeader || '');

    if (!token) {
      throw new AppError('Token not provided', 401, 'TOKEN_MISSING');
    }

    const result = await this.authService.verifyToken(token);

    res.status(200).json(result);
  });

  /**
   * Change user password
   */
  public changePassword = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const changeData: ChangePasswordDto = req.body;

    // Validate password confirmation
    if (changeData.newPassword !== changeData.confirmNewPassword) {
      throw new AppError('Las nuevas contraseñas no coinciden', 400, 'PASSWORD_MISMATCH');
    }

    // Get user ID from token (middleware should have added this)
    const userId = (req as any).user?.id;
    if (!userId) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const result = await this.authService.changePassword(
      userId,
      changeData.currentPassword,
      changeData.newPassword
    );

    res.status(200).json(result);
  });
}