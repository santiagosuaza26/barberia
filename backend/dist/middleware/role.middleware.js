"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoleMiddleware = void 0;
const user_role_enum_1 = require("@/models/enums/user-role.enum");
const error_middleware_1 = require("@/middleware/error.middleware");
class RoleMiddleware {
    static requireRole = (...allowedRoles) => (req, res, next) => {
        try {
            if (!req.user) {
                throw new error_middleware_1.AppError('Authentication required', 401, 'AUTH_REQUIRED');
            }
            if (!allowedRoles.includes(req.user.role)) {
                throw new error_middleware_1.AppError(`Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}`, 403, 'INSUFFICIENT_ROLE');
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
    static requireAdmin = (req, res, next) => {
        RoleMiddleware.requireRole(user_role_enum_1.UserRole.ADMIN, user_role_enum_1.UserRole.SUPER_ADMIN)(req, res, next);
    };
    static requireSuperAdmin = (req, res, next) => {
        RoleMiddleware.requireRole(user_role_enum_1.UserRole.SUPER_ADMIN)(req, res, next);
    };
    static requireBarberOrAdmin = (req, res, next) => {
        RoleMiddleware.requireRole(user_role_enum_1.UserRole.BARBER, user_role_enum_1.UserRole.ADMIN, user_role_enum_1.UserRole.SUPER_ADMIN)(req, res, next);
    };
    static requireAnyRole = (req, res, next) => {
        RoleMiddleware.requireRole(user_role_enum_1.UserRole.CLIENT, user_role_enum_1.UserRole.BARBER, user_role_enum_1.UserRole.ADMIN, user_role_enum_1.UserRole.SUPER_ADMIN)(req, res, next);
    };
    static requireMinimumRole = (minimumRole) => (req, res, next) => {
        try {
            if (!req.user) {
                throw new error_middleware_1.AppError('Authentication required', 401, 'AUTH_REQUIRED');
            }
            const roleHierarchy = {
                [user_role_enum_1.UserRole.CLIENT]: 1,
                [user_role_enum_1.UserRole.BARBER]: 2,
                [user_role_enum_1.UserRole.ADMIN]: 3,
                [user_role_enum_1.UserRole.SUPER_ADMIN]: 4,
            };
            const userRoleLevel = roleHierarchy[req.user.role];
            const requiredRoleLevel = roleHierarchy[minimumRole];
            if (userRoleLevel < requiredRoleLevel) {
                throw new error_middleware_1.AppError(`Access denied. Minimum required role: ${minimumRole}. Your role: ${req.user.role}`, 403, 'INSUFFICIENT_ROLE_LEVEL');
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
    static canAccessResource = (resourceOwnerIdField = 'userId') => (req, res, next) => {
        try {
            if (!req.user) {
                throw new error_middleware_1.AppError('Authentication required', 401, 'AUTH_REQUIRED');
            }
            if (req.user.role === user_role_enum_1.UserRole.SUPER_ADMIN) {
                return next();
            }
            if (req.user.role === user_role_enum_1.UserRole.ADMIN) {
                const resourceOwnerId = req.params[resourceOwnerIdField] || req.body[resourceOwnerIdField];
                if (resourceOwnerId) {
                }
                return next();
            }
            if (req.user.role === user_role_enum_1.UserRole.BARBER) {
                const resourceOwnerId = req.params[resourceOwnerIdField] || req.body[resourceOwnerIdField];
                if (resourceOwnerId && resourceOwnerId !== req.user.id) {
                }
                return next();
            }
            if (req.user.role === user_role_enum_1.UserRole.CLIENT) {
                const resourceOwnerId = req.params[resourceOwnerIdField] || req.body[resourceOwnerIdField];
                if (resourceOwnerId && resourceOwnerId !== req.user.id) {
                    throw new error_middleware_1.AppError('Access denied: can only access your own resources', 403, 'ACCESS_DENIED');
                }
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
    static canPerformAction = (action, resourceType) => (req, res, next) => {
        try {
            if (!req.user) {
                throw new error_middleware_1.AppError('Authentication required', 401, 'AUTH_REQUIRED');
            }
            const permissions = {
                [user_role_enum_1.UserRole.CLIENT]: {
                    user: ['read', 'update'],
                    appointment: ['create', 'read', 'update', 'delete'],
                    service: ['read'],
                    payment: ['read'],
                    testimonial: ['create', 'read', 'update', 'delete'],
                },
                [user_role_enum_1.UserRole.BARBER]: {
                    user: ['read'],
                    appointment: ['read', 'update'],
                    service: ['read'],
                    payment: ['read', 'create'],
                    inventory: ['read', 'create', 'update'],
                    testimonial: ['read'],
                },
                [user_role_enum_1.UserRole.ADMIN]: {
                    user: ['create', 'read', 'update', 'delete'],
                    appointment: ['create', 'read', 'update', 'delete'],
                    service: ['create', 'read', 'update', 'delete'],
                    payment: ['create', 'read', 'update', 'delete'],
                    inventory: ['create', 'read', 'update', 'delete'],
                    testimonial: ['read', 'update', 'delete'],
                    report: ['read'],
                    settings: ['read', 'update'],
                },
                [user_role_enum_1.UserRole.SUPER_ADMIN]: {
                    '*': ['*'],
                },
            };
            if (req.user.role === user_role_enum_1.UserRole.SUPER_ADMIN) {
                return next();
            }
            const userPermissions = permissions[req.user.role];
            if (!userPermissions) {
                throw new error_middleware_1.AppError('Invalid user role', 403, 'INVALID_ROLE');
            }
            const resourcePermissions = userPermissions[resourceType];
            if (!resourcePermissions) {
                throw new error_middleware_1.AppError(`Access denied: insufficient permissions for ${resourceType}`, 403, 'INSUFFICIENT_PERMISSIONS');
            }
            if (resourcePermissions.includes('*') || resourcePermissions.includes(action)) {
                return next();
            }
            throw new error_middleware_1.AppError(`Access denied: cannot ${action} ${resourceType}`, 403, 'ACTION_NOT_ALLOWED');
        }
        catch (error) {
            next(error);
        }
    };
    static canUpdateRole = (req, res, next) => {
        try {
            if (!req.user) {
                throw new error_middleware_1.AppError('Authentication required', 401, 'AUTH_REQUIRED');
            }
            const newRole = req.body.role;
            if (!newRole) {
                return next();
            }
            if (newRole === user_role_enum_1.UserRole.SUPER_ADMIN && req.user.role !== user_role_enum_1.UserRole.SUPER_ADMIN) {
                throw new error_middleware_1.AppError('Only super admins can assign super admin role', 403, 'CANNOT_ASSIGN_SUPER_ADMIN');
            }
            if (req.user.role === user_role_enum_1.UserRole.ADMIN) {
                if (![user_role_enum_1.UserRole.ADMIN, user_role_enum_1.UserRole.BARBER, user_role_enum_1.UserRole.CLIENT].includes(newRole)) {
                    throw new error_middleware_1.AppError('Admins cannot assign super admin role', 403, 'CANNOT_ASSIGN_SUPER_ADMIN');
                }
            }
            if (req.user.role === user_role_enum_1.UserRole.SUPER_ADMIN) {
                return next();
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
}
exports.RoleMiddleware = RoleMiddleware;
//# sourceMappingURL=role.middleware.js.map