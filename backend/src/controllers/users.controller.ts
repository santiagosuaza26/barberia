/**
 * User Controller
 * Handles HTTP requests for user management operations
 */

import { Request, Response, NextFunction } from 'express';
import { UserService } from '@/services/user.service';
import { AppError, asyncHandler } from '@/middleware/error.middleware';
import { ApiResponse } from '@/types/global.types';
import {
  CreateUserDto,
  UpdateUserDto,
  UpdateProfileDto,
  UserQueryDto,
  UserParamsDto,
  UserAppointmentsDto,
  ChangeUserRoleDto,
  ChangeUserStatusDto,
} from '@/models/dto/user.dto';
import { UserRole, UserStatus } from '@/models/enums/user-role.enum';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  /**
   * Get all users
   */
  public getAll = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const query = req.query as any;
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;

    const filters = {
      role: query.role as UserRole,
      status: query.status as UserStatus,
      search: query.search as string,
      includeInactive: query.includeInactive === 'true',
    };

    const result = await this.userService.getAllUsers(page, limit, filters);

    res.status(200).json(result);
  });

  /**
   * Get user by ID
   */
  public getById = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.userService.getUserById(id);

    res.status(200).json(result);
  });

  /**
   * Create new user
   */
  public create = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userData: CreateUserDto = req.body;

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

  /**
   * Update user
   */
  public update = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const updateData: UpdateUserDto = req.body;

    const result = await this.userService.updateUser(id, updateData);

    res.status(200).json(result);
  });

  /**
   * Delete user
   */
  public delete = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.userService.deleteUser(id);

    res.status(200).json(result);
  });

  /**
   * Get current user profile
   */
  public getProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const result = await this.userService.getCurrentUser(userId);

    res.status(200).json(result);
  });

  /**
   * Update current user profile
   */
  public updateProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId = (req as any).user?.id;
    const updateData: UpdateProfileDto = req.body;

    if (!userId) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const result = await this.userService.updateCurrentUser(userId, updateData);

    res.status(200).json(result);
  });

  /**
   * Get user appointments
   */
  public getUserAppointments = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { status, page = 1, limit = 10 } = req.query;

    const result = await this.userService.getUserAppointments(
      id,
      status as string,
      parseInt(page as string),
      parseInt(limit as string)
    );

    res.status(200).json(result);
  });

  /**
   * Change user role
   */
  public changeUserRole = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { role }: ChangeUserRoleDto = req.body;
    const adminUserId = (req as any).user?.id;

    if (!adminUserId) {
      throw new AppError('Admin user not authenticated', 401, 'UNAUTHORIZED');
    }

    const result = await this.userService.changeUserRole(id, role, adminUserId);

    res.status(200).json(result);
  });

  /**
   * Change user status
   */
  public changeUserStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };
    const { status }: ChangeUserStatusDto = req.body;
    const adminUserId = (req as any).user?.id;

    if (!adminUserId) {
      throw new AppError('Admin user not authenticated', 401, 'UNAUTHORIZED');
    }

    const result = await this.userService.changeUserStatus(id, status, adminUserId);

    res.status(200).json(result);
  });

  /**
   * Get user statistics
   */
  public getUserStats = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params as { id: string };

    const result = await this.userService.getUserStats(id);

    res.status(200).json(result);
  });

  /**
   * Bulk update users status
   */
  public bulkUpdateStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { userIds, status }: { userIds: string[]; status: UserStatus } = req.body;
    const adminUserId = (req as any).user?.id;

    if (!adminUserId) {
      throw new AppError('Admin user not authenticated', 401, 'UNAUTHORIZED');
    }

    if (!Array.isArray(userIds) || userIds.length === 0) {
      throw new AppError('User IDs array is required', 400, 'INVALID_USER_IDS');
    }

    const results = [];

    for (const userId of userIds) {
      try {
        const result = await this.userService.changeUserStatus(userId, status, adminUserId);
        results.push({ userId, success: true, data: result.data });
      } catch (error: any) {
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

  /**
   * Search users
   */
  public searchUsers = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { q, role, status, page = 1, limit = 10 } = req.query;

    if (!q || typeof q !== 'string') {
      throw new AppError('Search query is required', 400, 'SEARCH_QUERY_REQUIRED');
    }

    const filters = {
      search: q,
      role: role as UserRole,
      status: status as UserStatus,
    };

    const result = await this.userService.getAllUsers(
      parseInt(page as string),
      parseInt(limit as string),
      filters
    );

    res.status(200).json(result);
  });

  /**
   * Get users by role
   */
  public getUsersByRole = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { role } = req.params;
    const { page = 1, limit = 10 } = req.query;

    if (!Object.values(UserRole).includes(role as UserRole)) {
      throw new AppError('Invalid role specified', 400, 'INVALID_ROLE');
    }

    const result = await this.userService.getAllUsers(
      parseInt(page as string),
      parseInt(limit as string),
      { role: role as UserRole }
    );

    res.status(200).json(result);
  });

  /**
   * Get active barbers
   */
  public getActiveBarbers = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await this.userService.getAllUsers(1, 100, {
      role: UserRole.BARBER,
      status: UserStatus.ACTIVE,
    });

    res.status(200).json(result);
  });

  /**
   * Get active clients
   */
  public getActiveClients = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { page = 1, limit = 10 } = req.query;

    const result = await this.userService.getAllUsers(
      parseInt(page as string),
      parseInt(limit as string),
      {
        role: UserRole.CLIENT,
        status: UserStatus.ACTIVE,
      }
    );

    res.status(200).json(result);
  });
}