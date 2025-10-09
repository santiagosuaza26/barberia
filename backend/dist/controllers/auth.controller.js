"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("@/services/auth.service");
const jwt_utils_1 = require("@/utils/jwt.utils");
const error_middleware_1 = require("@/middleware/error.middleware");
class AuthController {
    authService;
    constructor() {
        this.authService = new auth_service_1.AuthService();
    }
    login = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const loginData = req.body;
        const result = await this.authService.login(loginData.email, loginData.password);
        res.status(200).json(result);
    });
    register = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const registerData = req.body;
        if (registerData.password !== registerData.confirmPassword) {
            throw new error_middleware_1.AppError('Las contraseñas no coinciden', 400, 'PASSWORD_MISMATCH');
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
    logout = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const authHeader = req.headers.authorization;
        const token = jwt_utils_1.JWTUtils.extractTokenFromHeader(authHeader || '');
        if (!token) {
            throw new error_middleware_1.AppError('Token not provided', 401, 'TOKEN_MISSING');
        }
        const result = await this.authService.logout(token);
        res.status(200).json(result);
    });
    refreshToken = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const refreshData = req.body;
        const result = await this.authService.refreshToken(refreshData.refreshToken);
        res.status(200).json(result);
    });
    forgotPassword = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const forgotData = req.body;
        const result = await this.authService.initiatePasswordReset(forgotData.email);
        res.status(200).json(result);
    });
    resetPassword = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const resetData = req.body;
        if (resetData.password !== resetData.confirmPassword) {
            throw new error_middleware_1.AppError('Las contraseñas no coinciden', 400, 'PASSWORD_MISMATCH');
        }
        const result = await this.authService.resetPassword(resetData.token, resetData.password);
        res.status(200).json(result);
    });
    verifyToken = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const authHeader = req.headers.authorization;
        const token = jwt_utils_1.JWTUtils.extractTokenFromHeader(authHeader || '');
        if (!token) {
            throw new error_middleware_1.AppError('Token not provided', 401, 'TOKEN_MISSING');
        }
        const result = await this.authService.verifyToken(token);
        res.status(200).json(result);
    });
    changePassword = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const changeData = req.body;
        if (changeData.newPassword !== changeData.confirmNewPassword) {
            throw new error_middleware_1.AppError('Las nuevas contraseñas no coinciden', 400, 'PASSWORD_MISMATCH');
        }
        const userId = req.user?.id;
        if (!userId) {
            throw new error_middleware_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const result = await this.authService.changePassword(userId, changeData.currentPassword, changeData.newPassword);
        res.status(200).json(result);
    });
}
exports.AuthController = AuthController;
//# sourceMappingURL=auth.controller.js.map