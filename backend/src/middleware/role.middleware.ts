/**
 * Role-based Authorization Middleware
 * Handles user role verification and permissions
 */

import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@/models/enums/user-role.enum';
import { AppError } from '@/middleware/error.middleware';

export class RoleMiddleware {
  /**
   * Require specific role(s)
   */
  public static requireRole = (...allowedRoles: UserRole[]) =>
    (req: Request, res: Response, next: NextFunction): void => {
      try {
        if (!req.user) {
          throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
        }

        if (!allowedRoles.includes(req.user.role)) {
          throw new AppError(
            `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}`,
            403,
            'INSUFFICIENT_ROLE'
          );
        }

        next();
      } catch (error) {
        next(error);
      }
    };

  /**
   * Require admin role (admin or super_admin)
   */
  public static requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
    RoleMiddleware.requireRole(UserRole.ADMIN, UserRole.SUPER_ADMIN)(req, res, next);
  };

  /**
   * Require super admin role only
   */
  public static requireSuperAdmin = (req: Request, res: Response, next: NextFunction): void => {
    RoleMiddleware.requireRole(UserRole.SUPER_ADMIN)(req, res, next);
  };

  /**
   * Require barber or admin role
   */
  public static requireBarberOrAdmin = (req: Request, res: Response, next: NextFunction): void => {
    RoleMiddleware.requireRole(UserRole.BARBER, UserRole.ADMIN, UserRole.SUPER_ADMIN)(req, res, next);
  };

  /**
   * Require client, barber, or admin role
   */
  public static requireAnyRole = (req: Request, res: Response, next: NextFunction): void => {
    RoleMiddleware.requireRole(
      UserRole.CLIENT,
      UserRole.BARBER,
      UserRole.ADMIN,
      UserRole.SUPER_ADMIN
    )(req, res, next);
  };

  /**
   * Check if user has minimum required role
   */
  public static requireMinimumRole = (minimumRole: UserRole) =>
    (req: Request, res: Response, next: NextFunction): void => {
      try {
        if (!req.user) {
          throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
        }

        const roleHierarchy = {
          [UserRole.CLIENT]: 1,
          [UserRole.BARBER]: 2,
          [UserRole.ADMIN]: 3,
          [UserRole.SUPER_ADMIN]: 4,
        };

        const userRoleLevel = roleHierarchy[req.user.role];
        const requiredRoleLevel = roleHierarchy[minimumRole];

        if (userRoleLevel < requiredRoleLevel) {
          throw new AppError(
            `Access denied. Minimum required role: ${minimumRole}. Your role: ${req.user.role}`,
            403,
            'INSUFFICIENT_ROLE_LEVEL'
          );
        }

        next();
      } catch (error) {
        next(error);
      }
    };

  /**
   * Check if user can access specific resource
   */
  public static canAccessResource = (resourceOwnerIdField: string = 'userId') =>
    (req: Request, res: Response, next: NextFunction): void => {
      try {
        if (!req.user) {
          throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
        }

        // Super admin can access everything
        if (req.user.role === UserRole.SUPER_ADMIN) {
          return next();
        }

        // Admin can access everything except super admin resources
        if (req.user.role === UserRole.ADMIN) {
          const resourceOwnerId = req.params[resourceOwnerIdField] || req.body[resourceOwnerIdField];

          // If trying to access another admin's resource, check if it's not a super admin
          if (resourceOwnerId) {
            // In a real scenario, you'd check the target user's role here
            // For now, we'll allow admins to access other users' resources
          }

          return next();
        }

        // Barber can access their own resources and client resources
        if (req.user.role === UserRole.BARBER) {
          const resourceOwnerId = req.params[resourceOwnerIdField] || req.body[resourceOwnerIdField];

          if (resourceOwnerId && resourceOwnerId !== req.user.id) {
            // Check if the resource belongs to a client (you'd need to query the DB for this)
            // For now, we'll be permissive
          }

          return next();
        }

        // Client can only access their own resources
        if (req.user.role === UserRole.CLIENT) {
          const resourceOwnerId = req.params[resourceOwnerIdField] || req.body[resourceOwnerIdField];

          if (resourceOwnerId && resourceOwnerId !== req.user.id) {
            throw new AppError('Access denied: can only access your own resources', 403, 'ACCESS_DENIED');
          }
        }

        next();
      } catch (error) {
        next(error);
      }
    };

  /**
   * Check if user can perform action on resource
   */
  public static canPerformAction = (action: string, resourceType: string) =>
    (req: Request, res: Response, next: NextFunction): void => {
      try {
        if (!req.user) {
          throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
        }

        // Define permissions matrix
        const permissions = {
          [UserRole.CLIENT]: {
            user: ['read', 'update'], // own profile
            appointment: ['create', 'read', 'update', 'delete'], // own appointments
            service: ['read'],
            payment: ['read'], // own payments
            testimonial: ['create', 'read', 'update', 'delete'], // own testimonials
          },
          [UserRole.BARBER]: {
            user: ['read'], // own profile and client profiles
            appointment: ['read', 'update'], // assigned appointments
            service: ['read'],
            payment: ['read', 'create'],
            inventory: ['read', 'create', 'update'], // stock movements
            testimonial: ['read'],
          },
          [UserRole.ADMIN]: {
            user: ['create', 'read', 'update', 'delete'],
            appointment: ['create', 'read', 'update', 'delete'],
            service: ['create', 'read', 'update', 'delete'],
            payment: ['create', 'read', 'update', 'delete'],
            inventory: ['create', 'read', 'update', 'delete'],
            testimonial: ['read', 'update', 'delete'],
            report: ['read'],
            settings: ['read', 'update'],
          },
          [UserRole.SUPER_ADMIN]: {
            '*': ['*'], // all permissions
          },
        };

        // Super admin has all permissions
        if (req.user.role === UserRole.SUPER_ADMIN) {
          return next();
        }

        const userPermissions = permissions[req.user.role];
        if (!userPermissions) {
          throw new AppError('Invalid user role', 403, 'INVALID_ROLE');
        }

        const resourcePermissions = userPermissions[resourceType as keyof typeof userPermissions];
        if (!resourcePermissions) {
          throw new AppError(`Access denied: insufficient permissions for ${resourceType}`, 403, 'INSUFFICIENT_PERMISSIONS');
        }

        // Check if user has permission for this action
        if (resourcePermissions.includes('*') || resourcePermissions.includes(action)) {
          return next();
        }

        throw new AppError(
          `Access denied: cannot ${action} ${resourceType}`,
          403,
          'ACTION_NOT_ALLOWED'
        );
      } catch (error) {
        next(error);
      }
    };

  /**
   * Validate role transition (for role updates)
   */
  public static canUpdateRole = (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const newRole = req.body.role;
      if (!newRole) {
        return next();
      }

      // Only super admin can assign super admin role
      if (newRole === UserRole.SUPER_ADMIN && req.user.role !== UserRole.SUPER_ADMIN) {
        throw new AppError('Only super admins can assign super admin role', 403, 'CANNOT_ASSIGN_SUPER_ADMIN');
      }

      // Admin can assign admin, barber, and client roles
      if (req.user.role === UserRole.ADMIN) {
        if (![UserRole.ADMIN, UserRole.BARBER, UserRole.CLIENT].includes(newRole)) {
          throw new AppError('Admins cannot assign super admin role', 403, 'CANNOT_ASSIGN_SUPER_ADMIN');
        }
      }

      // Super admin can assign any role
      if (req.user.role === UserRole.SUPER_ADMIN) {
        return next();
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}