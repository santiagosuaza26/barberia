"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const database_config_1 = require("@/config/database.config");
const password_utils_1 = require("@/utils/password.utils");
const user_role_enum_1 = require("@/models/enums/user-role.enum");
const error_middleware_1 = require("@/middleware/error.middleware");
class UserService {
    async getAllUsers(page = 1, limit = 10, filters = {}) {
        try {
            const skip = (page - 1) * limit;
            const where = {};
            if (filters.role) {
                where.role = filters.role;
            }
            if (filters.status && !filters.includeInactive) {
                where.status = filters.status;
            }
            if (filters.search) {
                where.OR = [
                    { firstName: { contains: filters.search, mode: 'insensitive' } },
                    { lastName: { contains: filters.search, mode: 'insensitive' } },
                    { email: { contains: filters.search, mode: 'insensitive' } },
                    ...(filters.search.replace(/\D/g, '').length >= 7 ? [
                        { phone: { contains: filters.search.replace(/\D/g, '') } },
                        { document: { contains: filters.search.replace(/\D/g, '') } }
                    ] : [])
                ];
            }
            const total = await database_config_1.prisma.user.count({ where });
            const users = await database_config_1.prisma.user.findMany({
                where,
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    document: true,
                    role: true,
                    status: true,
                    avatarUrl: true,
                    emailVerified: true,
                    phoneVerified: true,
                    createdAt: true,
                    updatedAt: true,
                    lastLogin: true,
                    _count: {
                        select: {
                            appointmentsAsClient: true,
                            appointmentsAsBarber: true,
                        }
                    }
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            });
            const totalPages = Math.ceil(total / limit);
            return {
                success: true,
                data: users,
                message: 'Usuarios obtenidos exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving users', 500, 'USER_RETRIEVAL_ERROR');
        }
    }
    async getUserById(id) {
        try {
            const user = await database_config_1.prisma.user.findUnique({
                where: { id },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    document: true,
                    role: true,
                    status: true,
                    avatarUrl: true,
                    emailVerified: true,
                    phoneVerified: true,
                    createdAt: true,
                    updatedAt: true,
                    lastLogin: true,
                    _count: {
                        select: {
                            appointmentsAsClient: true,
                            appointmentsAsBarber: true,
                            payments: true,
                            testimonials: true,
                        }
                    }
                },
            });
            if (!user) {
                throw new error_middleware_1.AppError('User not found', 404, 'USER_NOT_FOUND');
            }
            return {
                success: true,
                data: user,
                message: 'Usuario obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving user', 500, 'USER_RETRIEVAL_ERROR');
        }
    }
    async createUser(userData) {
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
            const password = userData.password || password_utils_1.PasswordUtils.generateSecurePassword();
            const hashedPassword = await password_utils_1.PasswordUtils.hashPassword(password);
            const newUser = await database_config_1.prisma.user.create({
                data: {
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    email: userData.email,
                    phone: userData.phone,
                    document: userData.document,
                    passwordHash: hashedPassword,
                    role: userData.role,
                    status: user_role_enum_1.UserStatus.ACTIVE,
                    avatarUrl: userData.avatarUrl,
                },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    document: true,
                    role: true,
                    status: true,
                    avatarUrl: true,
                    createdAt: true,
                },
            });
            return {
                success: true,
                data: { ...newUser, temporaryPassword: userData.password ? undefined : password },
                message: 'Usuario creado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error creating user', 500, 'USER_CREATION_ERROR');
        }
    }
    async updateUser(id, updateData) {
        try {
            const existingUser = await database_config_1.prisma.user.findUnique({
                where: { id },
                select: { id: true, email: true, document: true },
            });
            if (!existingUser) {
                throw new error_middleware_1.AppError('User not found', 404, 'USER_NOT_FOUND');
            }
            if (updateData.email || updateData.document) {
                const conflictUser = await database_config_1.prisma.user.findFirst({
                    where: {
                        AND: [
                            { id: { not: id } },
                            {
                                OR: [
                                    ...(updateData.email ? [{ email: updateData.email }] : []),
                                    ...(updateData.document ? [{ document: updateData.document }] : []),
                                ],
                            },
                        ],
                    },
                });
                if (conflictUser) {
                    throw new error_middleware_1.AppError('Email or document already exists', 409, 'USER_CONFLICT');
                }
            }
            const updatedUser = await database_config_1.prisma.user.update({
                where: { id },
                data: {
                    ...updateData,
                    updatedAt: new Date(),
                },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    document: true,
                    role: true,
                    status: true,
                    avatarUrl: true,
                    updatedAt: true,
                },
            });
            return {
                success: true,
                data: updatedUser,
                message: 'Usuario actualizado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error updating user', 500, 'USER_UPDATE_ERROR');
        }
    }
    async deleteUser(id) {
        try {
            const user = await database_config_1.prisma.user.findUnique({
                where: { id },
                select: { id: true, role: true },
            });
            if (!user) {
                throw new error_middleware_1.AppError('User not found', 404, 'USER_NOT_FOUND');
            }
            if (user.role === user_role_enum_1.UserRole.SUPER_ADMIN) {
                throw new error_middleware_1.AppError('Cannot delete super admin user', 403, 'CANNOT_DELETE_SUPER_ADMIN');
            }
            await database_config_1.prisma.user.update({
                where: { id },
                data: {
                    status: user_role_enum_1.UserStatus.INACTIVE,
                    deletedAt: new Date(),
                },
            });
            return {
                success: true,
                message: 'Usuario eliminado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error deleting user', 500, 'USER_DELETE_ERROR');
        }
    }
    async getCurrentUser(userId) {
        try {
            const user = await database_config_1.prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    document: true,
                    role: true,
                    status: true,
                    avatarUrl: true,
                    emailVerified: true,
                    phoneVerified: true,
                    createdAt: true,
                    updatedAt: true,
                    lastLogin: true,
                },
            });
            if (!user) {
                throw new error_middleware_1.AppError('User not found', 404, 'USER_NOT_FOUND');
            }
            return {
                success: true,
                data: user,
                message: 'Perfil obtenido exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving profile', 500, 'PROFILE_RETRIEVAL_ERROR');
        }
    }
    async updateCurrentUser(userId, updateData) {
        try {
            if (updateData.email || updateData.document) {
                const conflictUser = await database_config_1.prisma.user.findFirst({
                    where: {
                        AND: [
                            { id: { not: userId } },
                            {
                                OR: [
                                    ...(updateData.email ? [{ email: updateData.email }] : []),
                                    ...(updateData.document ? [{ document: updateData.document }] : []),
                                ],
                            },
                        ],
                    },
                });
                if (conflictUser) {
                    throw new error_middleware_1.AppError('Email or document already exists', 409, 'USER_CONFLICT');
                }
            }
            const updatedUser = await database_config_1.prisma.user.update({
                where: { id: userId },
                data: {
                    ...updateData,
                    updatedAt: new Date(),
                },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    document: true,
                    avatarUrl: true,
                    updatedAt: true,
                },
            });
            return {
                success: true,
                data: updatedUser,
                message: 'Perfil actualizado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error updating profile', 500, 'PROFILE_UPDATE_ERROR');
        }
    }
    async getUserAppointments(userId, status, page = 1, limit = 10) {
        try {
            const skip = (page - 1) * limit;
            const where = {
                OR: [
                    { clientId: userId },
                    { barberId: userId },
                ],
            };
            if (status) {
                where.status = status;
            }
            const total = await database_config_1.prisma.appointment.count({ where });
            const appointments = await database_config_1.prisma.appointment.findMany({
                where,
                select: {
                    id: true,
                    appointmentDate: true,
                    status: true,
                    duration: true,
                    price: true,
                    notes: true,
                    createdAt: true,
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            phone: true,
                        },
                    },
                    barber: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            phone: true,
                        },
                    },
                    service: {
                        select: {
                            id: true,
                            name: true,
                            category: true,
                            duration: true,
                            price: true,
                        },
                    },
                },
                orderBy: { appointmentDate: 'desc' },
                skip,
                take: limit,
            });
            return {
                success: true,
                data: appointments,
                message: 'Citas del usuario obtenidas exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            throw new error_middleware_1.AppError('Error retrieving user appointments', 500, 'USER_APPOINTMENTS_ERROR');
        }
    }
    async changeUserRole(userId, newRole, adminUserId) {
        try {
            const targetUser = await database_config_1.prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, role: true, status: true },
            });
            if (!targetUser) {
                throw new error_middleware_1.AppError('Target user not found', 404, 'USER_NOT_FOUND');
            }
            const adminUser = await database_config_1.prisma.user.findUnique({
                where: { id: adminUserId },
                select: { id: true, role: true },
            });
            if (!adminUser) {
                throw new error_middleware_1.AppError('Admin user not found', 404, 'ADMIN_NOT_FOUND');
            }
            if (targetUser.role === user_role_enum_1.UserRole.SUPER_ADMIN && adminUser.role !== user_role_enum_1.UserRole.SUPER_ADMIN) {
                throw new error_middleware_1.AppError('Only super admin can change super admin roles', 403, 'INSUFFICIENT_PERMISSIONS');
            }
            if (newRole === user_role_enum_1.UserRole.SUPER_ADMIN && adminUser.role !== user_role_enum_1.UserRole.SUPER_ADMIN) {
                throw new error_middleware_1.AppError('Only super admin can assign super admin role', 403, 'CANNOT_ASSIGN_SUPER_ADMIN');
            }
            const updatedUser = await database_config_1.prisma.user.update({
                where: { id: userId },
                data: {
                    role: newRole,
                    updatedAt: new Date(),
                },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    role: true,
                    updatedAt: true,
                },
            });
            return {
                success: true,
                data: updatedUser,
                message: 'Rol de usuario actualizado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error changing user role', 500, 'ROLE_CHANGE_ERROR');
        }
    }
    async changeUserStatus(userId, newStatus, adminUserId) {
        try {
            const targetUser = await database_config_1.prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, role: true, status: true },
            });
            if (!targetUser) {
                throw new error_middleware_1.AppError('Target user not found', 404, 'USER_NOT_FOUND');
            }
            const adminUser = await database_config_1.prisma.user.findUnique({
                where: { id: adminUserId },
                select: { id: true, role: true },
            });
            if (!adminUser) {
                throw new error_middleware_1.AppError('Admin user not found', 404, 'ADMIN_NOT_FOUND');
            }
            if (targetUser.role === user_role_enum_1.UserRole.SUPER_ADMIN && adminUser.role !== user_role_enum_1.UserRole.SUPER_ADMIN) {
                throw new error_middleware_1.AppError('Only super admin can change super admin status', 403, 'INSUFFICIENT_PERMISSIONS');
            }
            const updatedUser = await database_config_1.prisma.user.update({
                where: { id: userId },
                data: {
                    status: newStatus,
                    updatedAt: new Date(),
                    ...(newStatus === user_role_enum_1.UserStatus.INACTIVE ? { deletedAt: new Date() } : {}),
                },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    status: true,
                    updatedAt: true,
                },
            });
            return {
                success: true,
                data: updatedUser,
                message: 'Estado de usuario actualizado exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error changing user status', 500, 'STATUS_CHANGE_ERROR');
        }
    }
    async getUserStats(userId) {
        try {
            const user = await database_config_1.prisma.user.findUnique({
                where: { id: userId },
                select: { id: true },
            });
            if (!user) {
                throw new error_middleware_1.AppError('User not found', 404, 'USER_NOT_FOUND');
            }
            const [appointmentsAsClientCount, appointmentsAsBarberCount, paymentsCount] = await Promise.all([
                database_config_1.prisma.appointment.count({
                    where: { clientId: userId },
                }),
                database_config_1.prisma.appointment.count({
                    where: { barberId: userId },
                }),
                database_config_1.prisma.payment.count({
                    where: { clientId: userId },
                }),
            ]);
            return {
                success: true,
                data: {
                    totalAppointmentsAsClient: appointmentsAsClientCount || 0,
                    totalAppointmentsAsBarber: appointmentsAsBarberCount || 0,
                    totalPayments: paymentsCount || 0,
                },
                message: 'Estadísticas de usuario obtenidas exitosamente',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            if (error instanceof error_middleware_1.AppError) {
                throw error;
            }
            throw new error_middleware_1.AppError('Error retrieving user statistics', 500, 'USER_STATS_ERROR');
        }
    }
}
exports.UserService = UserService;
//# sourceMappingURL=user.service.js.map