"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const database_config_1 = require("@/config/database.config");
const password_utils_1 = require("@/utils/password.utils");
const jwt_utils_1 = require("@/utils/jwt.utils");
const user_role_enum_1 = require("@/models/enums/user-role.enum");
const error_middleware_1 = require("@/middleware/error.middleware");
const email_service_1 = require("./email.service");
class AuthService {
    async register(userData) {
        try {
            const existingUser = await database_config_1.prisma.user.findFirst({
                where: {
                    OR: [
                        { email: userData.email },
                        ...(userData.document ? [{ document: userData.document }] : []),
                    ],
                },
            });
            if (existingUser) {
                throw new error_middleware_1.AppError('User with this email or document already exists', 409, 'USER_EXISTS');
            }
            const passwordValidation = password_utils_1.PasswordUtils.validatePasswordPolicy(userData.password);
            if (!passwordValidation.isValid) {
                throw new error_middleware_1.AppError(`Password does not meet requirements: ${passwordValidation.errors.join(', ')}`, 400, 'WEAK_PASSWORD');
            }
            const hashedPassword = await password_utils_1.PasswordUtils.hashPassword(userData.password);
            const newUser = await database_config_1.prisma.user.create({
                data: {
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    email: userData.email,
                    phone: userData.phone,
                    document: userData.document,
                    passwordHash: hashedPassword,
                    role: userData.role || user_role_enum_1.UserRole.CLIENT,
                    status: user_role_enum_1.UserStatus.ACTIVE,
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
            try {
                await email_service_1.emailService.sendWelcomeEmail(newUser.email, newUser.firstName);
                console.log(`Welcome email sent to ${newUser.email}`);
            }
            catch (emailError) {
                console.error('Failed to send welcome email:', emailError);
            }
            return {
                success: true,
                data: { userId: newUser.id },
                message: 'Usuario registrado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error registering user', 500, 'REGISTRATION_ERROR');
        }
    }
    async login(email, password) {
        try {
            const user = await database_config_1.prisma.user.findUnique({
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
                throw new error_middleware_1.AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
            }
            if (user.status !== user_role_enum_1.UserStatus.ACTIVE) {
                throw new error_middleware_1.AppError('Account is not active', 401, 'ACCOUNT_INACTIVE');
            }
            const isPasswordValid = await password_utils_1.PasswordUtils.verifyPassword(password, user.passwordHash);
            if (!isPasswordValid) {
                throw new error_middleware_1.AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
            }
            await database_config_1.prisma.user.update({
                where: { id: user.id },
                data: { lastLogin: new Date() },
            });
            const tokenPayload = {
                id: user.id,
                email: user.email,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName,
            };
            const tokens = jwt_utils_1.JWTUtils.generateTokenPair(tokenPayload);
            const result = {
                user: {
                    id: user.id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: user.role,
                    status: user.status,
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
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error during login', 500, 'LOGIN_ERROR');
        }
    }
    async refreshToken(refreshToken) {
        try {
            const decoded = jwt_utils_1.JWTUtils.verifyRefreshToken(refreshToken);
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
            if (!user || user.status !== user_role_enum_1.UserStatus.ACTIVE) {
                throw new error_middleware_1.AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
            }
            const tokenPayload = {
                id: user.id,
                email: user.email,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName,
            };
            const accessToken = jwt_utils_1.JWTUtils.generateAccessToken(tokenPayload);
            const expiresIn = 24 * 60 * 60;
            return {
                success: true,
                data: { accessToken, expiresIn },
                message: 'Token refrescado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error refreshing token', 500, 'REFRESH_ERROR');
        }
    }
    async changePassword(userId, currentPassword, newPassword) {
        try {
            const user = await database_config_1.prisma.user.findUnique({
                where: { id: userId },
                select: { passwordHash: true },
            });
            if (!user) {
                throw new error_middleware_1.AppError('User not found', 404, 'USER_NOT_FOUND');
            }
            const isCurrentPasswordValid = await password_utils_1.PasswordUtils.verifyPassword(currentPassword, user.passwordHash);
            if (!isCurrentPasswordValid) {
                throw new error_middleware_1.AppError('Current password is incorrect', 400, 'INVALID_CURRENT_PASSWORD');
            }
            const passwordValidation = password_utils_1.PasswordUtils.validatePasswordPolicy(newPassword);
            if (!passwordValidation.isValid) {
                throw new error_middleware_1.AppError(`New password does not meet requirements: ${passwordValidation.errors.join(', ')}`, 400, 'WEAK_NEW_PASSWORD');
            }
            const hashedNewPassword = await password_utils_1.PasswordUtils.hashPassword(newPassword);
            await database_config_1.prisma.user.update({
                where: { id: userId },
                data: { passwordHash: hashedNewPassword },
            });
            return {
                success: true,
                message: 'Contraseña cambiada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error changing password', 500, 'CHANGE_PASSWORD_ERROR');
        }
    }
    async initiatePasswordReset(email) {
        try {
            const user = await database_config_1.prisma.user.findUnique({
                where: { email },
                select: { id: true, firstName: true, email: true, status: true },
            });
            if (!user) {
                return {
                    success: true,
                    message: 'Si el correo existe, recibirás un email con instrucciones',
                    timestamp: new Date().toISOString(),
                };
            }
            if (user.status !== user_role_enum_1.UserStatus.ACTIVE) {
                throw new error_middleware_1.AppError('Account is not active', 401, 'ACCOUNT_INACTIVE');
            }
            const resetToken = jwt_utils_1.JWTUtils.generatePasswordResetToken(email);
            try {
                await email_service_1.emailService.sendPasswordResetEmail(email, resetToken, user.firstName);
                console.log(`Password reset email sent to ${email}`);
            }
            catch (emailError) {
                console.error('Failed to send password reset email:', emailError);
            }
            return {
                success: true,
                message: 'Si el correo existe, recibirás un email con instrucciones para restablecer tu contraseña',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error initiating password reset', 500, 'PASSWORD_RESET_ERROR');
        }
    }
    async resetPassword(token, newPassword) {
        try {
            const tokenValidation = jwt_utils_1.JWTUtils.verifyPasswordResetToken(token);
            if (!tokenValidation.valid) {
                throw new error_middleware_1.AppError('Invalid or expired reset token', 400, 'INVALID_RESET_TOKEN');
            }
            const passwordValidation = password_utils_1.PasswordUtils.validatePasswordPolicy(newPassword);
            if (!passwordValidation.isValid) {
                throw new error_middleware_1.AppError(`New password does not meet requirements: ${passwordValidation.errors.join(', ')}`, 400, 'WEAK_NEW_PASSWORD');
            }
            const hashedPassword = await password_utils_1.PasswordUtils.hashPassword(newPassword);
            await database_config_1.prisma.user.update({
                where: { email: tokenValidation.email },
                data: { passwordHash: hashedPassword },
            });
            return {
                success: true,
                message: 'Contraseña restablecida exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error resetting password', 500, 'RESET_PASSWORD_ERROR');
        }
    }
    async verifyToken(token) {
        try {
            const decoded = jwt_utils_1.JWTUtils.verifyAccessToken(token);
            const user = await database_config_1.prisma.user.findUnique({
                where: { id: decoded.id },
                select: { id: true, status: true },
            });
            if (!user || user.status !== user_role_enum_1.UserStatus.ACTIVE) {
                throw new error_middleware_1.AppError('Invalid token', 401, 'INVALID_TOKEN');
            }
            return {
                success: true,
                data: decoded,
                message: 'Token válido',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error verifying token', 500, 'TOKEN_VERIFICATION_ERROR');
        }
    }
    async logout(token) {
        try {
            return {
                success: true,
                message: 'Sesión cerrada exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error during logout', 500, 'LOGOUT_ERROR');
        }
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map