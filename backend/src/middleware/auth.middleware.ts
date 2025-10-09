/**
 * Authentication Middleware
 * Handles JWT token verification and user authentication
 */

import { Request, Response, NextFunction } from 'express';
import { JWTUtils, JWTPayload } from '@/utils/jwt.utils';
import { prisma } from '@/config/database.config';
import { UserRole, UserStatus } from '@/models/enums/user-role.enum';
import { AppError } from '@/middleware/error.middleware';

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: UserRole;
        firstName: string;
        lastName: string;
      };
    }
  }
}

export class AuthMiddleware {
  /**
   * Verify JWT token and authenticate user
   */
  public static authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        throw new AppError('Authorization header is required', 401, 'AUTH_HEADER_MISSING');
      }

      const token = JWTUtils.extractTokenFromHeader(authHeader);
      if (!token) {
        throw new AppError('Invalid authorization header format', 401, 'INVALID_AUTH_FORMAT');
      }

      // Verify token
      const decoded: JWTPayload = JWTUtils.verifyAccessToken(token);

      // Check if user still exists and is active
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

      if (!user) {
        throw new AppError('User not found', 401, 'USER_NOT_FOUND');
      }

      if (user.status !== UserStatus.ACTIVE) {
        throw new AppError('User account is not active', 401, 'USER_INACTIVE');
      }

      // Add user to request object
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role as UserRole,
        firstName: user.firstName,
        lastName: user.lastName,
      };

      next();
    } catch (error) {
      if (error instanceof AppError) {
        next(error);
      } else {
        next(new AppError('Invalid or expired token', 401, 'INVALID_TOKEN'));
      }
    }
  };

  /**
   * Optional authentication - doesn't fail if no token provided
   */
  public static optionalAuth = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        // No token provided, continue without authentication
        return next();
      }

      const token = JWTUtils.extractTokenFromHeader(authHeader);
      if (!token) {
        // Invalid format, continue without authentication
        return next();
      }

      // Try to verify token
      try {
        const decoded: JWTPayload = JWTUtils.verifyAccessToken(token);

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

        if (user && user.status === UserStatus.ACTIVE) {
          req.user = {
            id: user.id,
            email: user.email,
            role: user.role as UserRole,
            firstName: user.firstName,
            lastName: user.lastName,
          };
        }
      } catch (error) {
        // Token verification failed, continue without authentication
        // Don't throw error, just continue
      }

      next();
    } catch (error) {
      // If there's any error in the optional auth process, just continue
      next();
    }
  };

  /**
   * Check if user owns the resource or is admin
   */
  public static resourceOwnerOrAdmin = (resourceUserIdField: string = 'userId') =>
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
        }

        const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];

        if (!resourceUserId) {
          throw new AppError('Resource user ID not provided', 400, 'RESOURCE_ID_MISSING');
        }

        // Allow if user is admin or super_admin
        if (req.user.role === UserRole.ADMIN || req.user.role === UserRole.SUPER_ADMIN) {
          return next();
        }

        // Allow if user owns the resource
        if (req.user.id === resourceUserId) {
          return next();
        }

        throw new AppError('Access denied: insufficient permissions', 403, 'ACCESS_DENIED');
      } catch (error) {
        next(error);
      }
    };

  /**
   * Extract user ID from token without full authentication
   */
  public static extractUserFromToken = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return next();
      }

      const token = JWTUtils.extractTokenFromHeader(authHeader);
      if (!token) {
        return next();
      }

      try {
        const decoded: JWTPayload = JWTUtils.verifyAccessToken(token);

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

        if (user && user.status === UserStatus.ACTIVE) {
          req.user = {
            id: user.id,
            email: user.email,
            role: user.role as UserRole,
            firstName: user.firstName,
            lastName: user.lastName,
          };
        }
      } catch (error) {
        // Token verification failed, continue without user
      }

      next();
    } catch (error) {
      next();
    }
  };
}