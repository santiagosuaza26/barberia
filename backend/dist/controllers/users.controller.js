"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const user_service_1 = require("@/services/user.service");
const error_middleware_1 = require("@/middleware/error.middleware");
const user_role_enum_1 = require("@/models/enums/user-role.enum");
class UserController {
    userService;
    constructor() {
        this.userService = new user_service_1.UserService();
    }
    getAll = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const query = req.query;
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 10;
        const filters = {
            role: query.role,
            status: query.status,
            search: query.search,
            includeInactive: query.includeInactive === 'true',
        };
        const result = await this.userService.getAllUsers(page, limit, filters);
        res.status(200).json(result);
    });
    getById = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.userService.getUserById(id);
        res.status(200).json(result);
    });
    create = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const userData = req.body;
        const result = await this.userService.createUser({
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            phone: userData.phone,
            document: userData.document,
            role: userData.role,
            avatarUrl: userData.avatarUrl,
        });
        res.status(201).json(result);
    });
    update = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const updateData = req.body;
        const result = await this.userService.updateUser(id, updateData);
        res.status(200).json(result);
    });
    delete = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.userService.deleteUser(id);
        res.status(200).json(result);
    });
    getProfile = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const userId = req.user?.id;
        if (!userId) {
            throw new error_middleware_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const result = await this.userService.getCurrentUser(userId);
        res.status(200).json(result);
    });
    updateProfile = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const userId = req.user?.id;
        const updateData = req.body;
        if (!userId) {
            throw new error_middleware_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const result = await this.userService.updateCurrentUser(userId, updateData);
        res.status(200).json(result);
    });
    getUserAppointments = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { status, page = 1, limit = 10 } = req.query;
        const result = await this.userService.getUserAppointments(id, status, parseInt(page), parseInt(limit));
        res.status(200).json(result);
    });
    changeUserRole = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { role } = req.body;
        const adminUserId = req.user?.id;
        if (!adminUserId) {
            throw new error_middleware_1.AppError('Admin user not authenticated', 401, 'UNAUTHORIZED');
        }
        const result = await this.userService.changeUserRole(id, role, adminUserId);
        res.status(200).json(result);
    });
    changeUserStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const { status } = req.body;
        const adminUserId = req.user?.id;
        if (!adminUserId) {
            throw new error_middleware_1.AppError('Admin user not authenticated', 401, 'UNAUTHORIZED');
        }
        const result = await this.userService.changeUserStatus(id, status, adminUserId);
        res.status(200).json(result);
    });
    getUserStats = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { id } = req.params;
        const result = await this.userService.getUserStats(id);
        res.status(200).json(result);
    });
    bulkUpdateStatus = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { userIds, status } = req.body;
        const adminUserId = req.user?.id;
        if (!adminUserId) {
            throw new error_middleware_1.AppError('Admin user not authenticated', 401, 'UNAUTHORIZED');
        }
        if (!Array.isArray(userIds) || userIds.length === 0) {
            throw new error_middleware_1.AppError('User IDs array is required', 400, 'INVALID_USER_IDS');
        }
        const results = [];
        for (const userId of userIds) {
            try {
                const result = await this.userService.changeUserStatus(userId, status, adminUserId);
                results.push({ userId, success: true, data: result.data });
            }
            catch (error) {
                results.push({
                    userId,
                    success: false,
                    error: error.message || 'Unknown error'
                });
            }
        }
        res.status(200).json({
            success: true,
            data: results,
            message: `Procesadas ${results.length} actualizaciones de estado`,
            timestamp: new Date().toISOString(),
        });
    });
    searchUsers = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { q, role, status, page = 1, limit = 10 } = req.query;
        if (!q || typeof q !== 'string') {
            throw new error_middleware_1.AppError('Search query is required', 400, 'SEARCH_QUERY_REQUIRED');
        }
        const filters = {
            search: q,
            role: role,
            status: status,
        };
        const result = await this.userService.getAllUsers(parseInt(page), parseInt(limit), filters);
        res.status(200).json(result);
    });
    getUsersByRole = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { role } = req.params;
        const { page = 1, limit = 10 } = req.query;
        if (!Object.values(user_role_enum_1.UserRole).includes(role)) {
            throw new error_middleware_1.AppError('Invalid role specified', 400, 'INVALID_ROLE');
        }
        const result = await this.userService.getAllUsers(parseInt(page), parseInt(limit), { role: role });
        res.status(200).json(result);
    });
    getActiveBarbers = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const result = await this.userService.getAllUsers(1, 100, {
            role: user_role_enum_1.UserRole.BARBER,
            status: user_role_enum_1.UserStatus.ACTIVE,
        });
        res.status(200).json(result);
    });
    getActiveClients = (0, error_middleware_1.asyncHandler)(async (req, res, next) => {
        const { page = 1, limit = 10 } = req.query;
        const result = await this.userService.getAllUsers(parseInt(page), parseInt(limit), {
            role: user_role_enum_1.UserRole.CLIENT,
            status: user_role_enum_1.UserStatus.ACTIVE,
        });
        res.status(200).json(result);
    });
}
exports.UserController = UserController;
//# sourceMappingURL=users.controller.js.map