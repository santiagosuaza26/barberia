"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthMiddleware = void 0;
const jwt_utils_1 = require("@/utils/jwt.utils");
const database_config_1 = require("@/config/database.config");
const user_role_enum_1 = require("@/models/enums/user-role.enum");
const error_middleware_1 = require("@/middleware/error.middleware");
class AuthMiddleware {
    static authenticate = async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                throw new error_middleware_1.AppError('Authorization header is required', 401, 'AUTH_HEADER_MISSING');
            }
            const token = jwt_utils_1.JWTUtils.extractTokenFromHeader(authHeader);
            if (!token) {
                throw new error_middleware_1.AppError('Invalid authorization header format', 401, 'INVALID_AUTH_FORMAT');
            }
            const decoded = jwt_utils_1.JWTUtils.verifyAccessToken(token);
            const user = await database_config_1.prisma.user.findUnique({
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
                throw new error_middleware_1.AppError('User not found', 401, 'USER_NOT_FOUND');
            }
            if (user.status !== user_role_enum_1.UserStatus.ACTIVE) {
                throw new error_middleware_1.AppError('User account is not active', 401, 'USER_INACTIVE');
            }
            req.user = {
                id: user.id,
                email: user.email,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName,
            };
            next();
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                next(error);
            }
            else {
                next(new error_middleware_1.AppError('Invalid or expired token', 401, 'INVALID_TOKEN'));
            }
        }
    };
    static optionalAuth = async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                return next();
            }
            const token = jwt_utils_1.JWTUtils.extractTokenFromHeader(authHeader);
            if (!token) {
                return next();
            }
            try {
                const decoded = jwt_utils_1.JWTUtils.verifyAccessToken(token);
                const user = await database_config_1.prisma.user.findUnique({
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
                if (user && user.status === user_role_enum_1.UserStatus.ACTIVE) {
                    req.user = {
                        id: user.id,
                        email: user.email,
                        role: user.role,
                        firstName: user.firstName,
                        lastName: user.lastName,
                    };
                }
            }
            catch (error) {
            }
            next();
        }
        catch (error) {
            next();
        }
    };
    static resourceOwnerOrAdmin = (resourceUserIdField = 'userId') => async (req, res, next) => {
        try {
            if (!req.user) {
                throw new error_middleware_1.AppError('Authentication required', 401, 'AUTH_REQUIRED');
            }
            const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];
            if (!resourceUserId) {
                throw new error_middleware_1.AppError('Resource user ID not provided', 400, 'RESOURCE_ID_MISSING');
            }
            if (req.user.role === user_role_enum_1.UserRole.ADMIN || req.user.role === user_role_enum_1.UserRole.SUPER_ADMIN) {
                return next();
            }
            if (req.user.id === resourceUserId) {
                return next();
            }
            throw new error_middleware_1.AppError('Access denied: insufficient permissions', 403, 'ACCESS_DENIED');
        }
        catch (error) {
            next(error);
        }
    };
    static extractUserFromToken = async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                return next();
            }
            const token = jwt_utils_1.JWTUtils.extractTokenFromHeader(authHeader);
            if (!token) {
                return next();
            }
            try {
                const decoded = jwt_utils_1.JWTUtils.verifyAccessToken(token);
                const user = await database_config_1.prisma.user.findUnique({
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
                if (user && user.status === user_role_enum_1.UserStatus.ACTIVE) {
                    req.user = {
                        id: user.id,
                        email: user.email,
                        role: user.role,
                        firstName: user.firstName,
                        lastName: user.lastName,
                    };
                }
            }
            catch (error) {
            }
            next();
        }
        catch (error) {
            next();
        }
    };
}
exports.AuthMiddleware = AuthMiddleware;
//# sourceMappingURL=auth.middleware.js.map