/**
 * User Service
 * Handles user management business logic
 */

import { prisma } from '@/config/database.config';
import { PasswordUtils } from '@/utils/password.utils';
import { UserRole, UserStatus } from '@/models/enums/user-role.enum';
import { AppError } from '@/middleware/error.middleware';
import { ApiResponse, PaginatedResponse } from '@/types/global.types';

export interface UserFilters {
  role?: UserRole;
  status?: UserStatus;
  search?: string;
  includeInactive?: boolean;
}

export interface CreateUserData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  document?: string;
  role: UserRole;
  avatarUrl?: string;
  password?: string;
}

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  document?: string;
  status?: UserStatus;
  avatarUrl?: string;
}

export class UserService {
  /**
   * Get all users with pagination and filters
   */
  public async getAllUsers(
    page: number = 1,
    limit: number = 10,
    filters: UserFilters = {}
  ): Promise<ApiResponse<any[]>> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};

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

      // Get total count
      const total = await prisma.user.count({ where });

      // Get users
      const users = await prisma.user.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving users', 500, 'USER_RETRIEVAL_ERROR');
    }
  }

  /**
   * Get user by ID
   */
  public async getUserById(id: string): Promise<ApiResponse<any>> {
    try {
      const user = await prisma.user.findUnique({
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
        throw new AppError('User not found', 404, 'USER_NOT_FOUND');
      }

      return {
        success: true,
        data: user,
        message: 'Usuario obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving user', 500, 'USER_RETRIEVAL_ERROR');
    }
  }

  /**
   * Create new user
   */
  public async createUser(userData: CreateUserData): Promise<ApiResponse<any>> {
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

      // Generate temporary password if not provided
      const password = userData.password || PasswordUtils.generateSecurePassword();
      const hashedPassword = await PasswordUtils.hashPassword(password);

      // Create user
      const newUser = await prisma.user.create({
        data: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          phone: userData.phone,
          document: userData.document,
          passwordHash: hashedPassword,
          role: userData.role,
          status: UserStatus.ACTIVE,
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

      // TODO: Send welcome email with temporary password

      return {
        success: true,
        data: { ...newUser, temporaryPassword: userData.password ? undefined : password },
        message: 'Usuario creado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error creating user', 500, 'USER_CREATION_ERROR');
    }
  }

  /**
   * Update user
   */
  public async updateUser(id: string, updateData: UpdateUserData): Promise<ApiResponse<any>> {
    try {
      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { id },
        select: { id: true, email: true, document: true },
      });

      if (!existingUser) {
        throw new AppError('User not found', 404, 'USER_NOT_FOUND');
      }

      // Check for email/document conflicts if updating them
      if (updateData.email || updateData.document) {
        const conflictUser = await prisma.user.findFirst({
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
          throw new AppError(
            'Email or document already exists',
            409,
            'USER_CONFLICT'
          );
        }
      }

      // Update user
      const updatedUser = await prisma.user.update({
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error updating user', 500, 'USER_UPDATE_ERROR');
    }
  }

  /**
   * Delete user (soft delete)
   */
  public async deleteUser(id: string): Promise<ApiResponse<void>> {
    try {
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true, role: true },
      });

      if (!user) {
        throw new AppError('User not found', 404, 'USER_NOT_FOUND');
      }

      // Prevent deletion of super admin users
      if (user.role === UserRole.SUPER_ADMIN) {
        throw new AppError('Cannot delete super admin user', 403, 'CANNOT_DELETE_SUPER_ADMIN');
      }

      // Soft delete user
      await prisma.user.update({
        where: { id },
        data: {
          status: UserStatus.INACTIVE,
          deletedAt: new Date(),
        },
      });

      return {
        success: true,
        message: 'Usuario eliminado exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error deleting user', 500, 'USER_DELETE_ERROR');
    }
  }

  /**
   * Get current user profile
   */
  public async getCurrentUser(userId: string): Promise<ApiResponse<any>> {
    try {
      const user = await prisma.user.findUnique({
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
        throw new AppError('User not found', 404, 'USER_NOT_FOUND');
      }

      return {
        success: true,
        data: user,
        message: 'Perfil obtenido exitosamente',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error retrieving profile', 500, 'PROFILE_RETRIEVAL_ERROR');
    }
  }

  /**
   * Update current user profile
   */
  public async updateCurrentUser(
    userId: string,
    updateData: Partial<UpdateUserData>
  ): Promise<ApiResponse<any>> {
    try {
      // Check for email/document conflicts if updating them
      if (updateData.email || updateData.document) {
        const conflictUser = await prisma.user.findFirst({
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
          throw new AppError(
            'Email or document already exists',
            409,
            'USER_CONFLICT'
          );
        }
      }

      // Update user
      const updatedUser = await prisma.user.update({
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error updating profile', 500, 'PROFILE_UPDATE_ERROR');
    }
  }

  /**
   * Get user appointments
   */
  public async getUserAppointments(
    userId: string,
    status?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<ApiResponse<any[]>> {
    try {
      const skip = (page - 1) * limit;

      const where: any = {
        OR: [
          { clientId: userId },
          { barberId: userId },
        ],
      };

      if (status) {
        where.status = status;
      }

      const total = await prisma.appointment.count({ where });

      const appointments = await prisma.appointment.findMany({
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
    } catch (error) {
      throw new AppError('Error retrieving user appointments', 500, 'USER_APPOINTMENTS_ERROR');
    }
  }

  /**
   * Change user role
   */
  public async changeUserRole(userId: string, newRole: UserRole, adminUserId: string): Promise<ApiResponse<any>> {
    try {
      // Check if target user exists
      const targetUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true, status: true },
      });

      if (!targetUser) {
        throw new AppError('Target user not found', 404, 'USER_NOT_FOUND');
      }

      // Check if admin user exists and has permission
      const adminUser = await prisma.user.findUnique({
        where: { id: adminUserId },
        select: { id: true, role: true },
      });

      if (!adminUser) {
        throw new AppError('Admin user not found', 404, 'ADMIN_NOT_FOUND');
      }

      // Validate role change permissions
      if (targetUser.role === UserRole.SUPER_ADMIN && adminUser.role !== UserRole.SUPER_ADMIN) {
        throw new AppError('Only super admin can change super admin roles', 403, 'INSUFFICIENT_PERMISSIONS');
      }

      if (newRole === UserRole.SUPER_ADMIN && adminUser.role !== UserRole.SUPER_ADMIN) {
        throw new AppError('Only super admin can assign super admin role', 403, 'CANNOT_ASSIGN_SUPER_ADMIN');
      }

      // Update user role
      const updatedUser = await prisma.user.update({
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error changing user role', 500, 'ROLE_CHANGE_ERROR');
    }
  }

  /**
   * Change user status
   */
  public async changeUserStatus(userId: string, newStatus: UserStatus, adminUserId: string): Promise<ApiResponse<any>> {
    try {
      // Check if target user exists
      const targetUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true, status: true },
      });

      if (!targetUser) {
        throw new AppError('Target user not found', 404, 'USER_NOT_FOUND');
      }

      // Check if admin user exists and has permission
      const adminUser = await prisma.user.findUnique({
        where: { id: adminUserId },
        select: { id: true, role: true },
      });

      if (!adminUser) {
        throw new AppError('Admin user not found', 404, 'ADMIN_NOT_FOUND');
      }

      // Prevent status changes for super admin users by non-super admins
      if (targetUser.role === UserRole.SUPER_ADMIN && adminUser.role !== UserRole.SUPER_ADMIN) {
        throw new AppError('Only super admin can change super admin status', 403, 'INSUFFICIENT_PERMISSIONS');
      }

      // Update user status
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          status: newStatus,
          updatedAt: new Date(),
          ...(newStatus === UserStatus.INACTIVE ? { deletedAt: new Date() } : {}),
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
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Error changing user status', 500, 'STATUS_CHANGE_ERROR');
    }
  }

  /**
    * Get user statistics
    */
   public async getUserStats(userId: string): Promise<ApiResponse<any>> {
     try {
       // First verify that the user exists
       const user = await prisma.user.findUnique({
         where: { id: userId },
         select: { id: true },
       });

       if (!user) {
         throw new AppError('User not found', 404, 'USER_NOT_FOUND');
       }

       // Get counts for each relationship separately for better type safety
       const [appointmentsAsClientCount, appointmentsAsBarberCount, paymentsCount] = await Promise.all([
         prisma.appointment.count({
           where: { clientId: userId },
         }),
         prisma.appointment.count({
           where: { barberId: userId },
         }),
         prisma.payment.count({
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
     } catch (error) {
       if (error instanceof AppError) {
         throw error;
       }
       throw new AppError('Error retrieving user statistics', 500, 'USER_STATS_ERROR');
     }
   }
}