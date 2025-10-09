/// <reference types="jest" />

/**
 * Authentication Service Unit Tests
 * Tests for authentication business logic
 */

import { AuthService } from '../../src/services/auth.service';
import { prisma } from '../../src/config/database.config';
import { PasswordUtils } from '../../src/utils/password.utils';
import { JWTUtils } from '../../src/utils/jwt.utils';
import { UserRole, UserStatus } from '../../src/models/enums/user-role.enum';
import { AppError } from '../../src/middleware/error.middleware';

// Mock dependencies
jest.mock('../../src/config/database.config');
jest.mock('../../src/utils/password.utils');
jest.mock('../../src/utils/jwt.utils');

const mockPrisma: jest.Mocked<typeof prisma> = prisma as jest.Mocked<typeof prisma>;
const mockPasswordUtils = PasswordUtils as jest.Mocked<typeof PasswordUtils>;
const mockJWTUtils = JWTUtils as jest.Mocked<typeof JWTUtils>;

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('register', () => {
    const userData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+1234567890',
      document: '12345678',
      password: 'SecurePass123',
      role: UserRole.CLIENT,
    };

    it('should register a new user successfully', async () => {
      // Arrange
      mockPrisma.user.findFirst.mockResolvedValue(null);
      mockPasswordUtils.validatePasswordPolicy.mockReturnValue({ isValid: true, errors: [] });
      mockPasswordUtils.hashPassword.mockResolvedValue('hashedPassword');
      mockPrisma.user.create.mockResolvedValue({
        id: 'user-id',
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        role: userData.role,
        status: UserStatus.ACTIVE,
      } as any);

      // Act
      const result = await authService.register(userData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data.userId).toBe('user-id');
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          phone: userData.phone,
          document: userData.document,
          passwordHash: 'hashedPassword',
          role: userData.role,
          status: UserStatus.ACTIVE,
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
    });

    it('should throw error if user already exists', async () => {
      // Arrange
      mockPrisma.user.findFirst.mockResolvedValue({
        id: 'existing-user-id',
        email: userData.email,
      } as any);

      // Act & Assert
      await expect(authService.register(userData)).rejects.toThrow(
        new AppError('User with this email or document already exists', 409, 'USER_EXISTS')
      );
    });

    it('should throw error for weak password', async () => {
      // Arrange
      mockPrisma.user.findFirst.mockResolvedValue(null);
      mockPasswordUtils.validatePasswordPolicy.mockReturnValue({
        isValid: false,
        errors: ['Password too weak'],
      });

      // Act & Assert
      await expect(authService.register(userData)).rejects.toThrow(
        new AppError('Password does not meet requirements: Password too weak', 400, 'WEAK_PASSWORD')
      );
    });
  });

  describe('login', () => {
    const email = 'john.doe@example.com';
    const password = 'SecurePass123';

    it('should login successfully with valid credentials', async () => {
      // Arrange
      const mockUser = {
        id: 'user-id',
        firstName: 'John',
        lastName: 'Doe',
        email,
        passwordHash: 'hashedPassword',
        role: UserRole.CLIENT,
        status: UserStatus.ACTIVE,
        avatarUrl: null,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser as any);
      mockPasswordUtils.verifyPassword.mockResolvedValue(true);
      mockPrisma.user.update.mockResolvedValue(mockUser as any);
      mockJWTUtils.generateTokenPair.mockReturnValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        expiresIn: 3600,
      });

      // Act
      const result = await authService.login(email, password);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data.user.email).toBe(email);
      expect(result.data.tokens.accessToken).toBe('access-token');
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-id' },
        data: { lastLogin: expect.any(Date) },
      });
    });

    it('should throw error for invalid credentials', async () => {
      // Arrange
      mockPrisma.user.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.login(email, password)).rejects.toThrow(
        new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS')
      );
    });

    it('should throw error for inactive account', async () => {
      // Arrange
      const mockUser = {
        id: 'user-id',
        email,
        status: UserStatus.INACTIVE,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser as any);

      // Act & Assert
      await expect(authService.login(email, password)).rejects.toThrow(
        new AppError('Account is not active', 401, 'ACCOUNT_INACTIVE')
      );
    });
  });

  describe('refreshToken', () => {
    const refreshToken = 'valid-refresh-token';

    it('should refresh token successfully', async () => {
      // Arrange
      const decodedToken = { id: 'user-id', email: 'test@example.com' };
      const mockUser = {
        id: 'user-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        role: UserRole.CLIENT,
        status: UserStatus.ACTIVE,
      };

      mockJWTUtils.verifyRefreshToken.mockReturnValue(decodedToken);
      mockPrisma.user.findUnique.mockResolvedValue(mockUser as any);
      mockJWTUtils.generateAccessToken.mockReturnValue('new-access-token');

      // Act
      const result = await authService.refreshToken(refreshToken);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data.accessToken).toBe('new-access-token');
      expect(mockJWTUtils.generateAccessToken).toHaveBeenCalledWith({
        id: 'user-id',
        email: 'test@example.com',
        role: UserRole.CLIENT,
        firstName: 'John',
        lastName: 'Doe',
      });
    });

    it('should throw error for invalid refresh token', async () => {
      // Arrange
      mockJWTUtils.verifyRefreshToken.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act & Assert
      await expect(authService.refreshToken(refreshToken)).rejects.toThrow(AppError);
    });
  });

  describe('changePassword', () => {
    const userId = 'user-id';
    const currentPassword = 'oldPassword';
    const newPassword = 'NewSecurePass123';

    it('should change password successfully', async () => {
      // Arrange
      const mockUser = { passwordHash: 'oldHash' };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser as any);
      mockPasswordUtils.verifyPassword.mockResolvedValue(true);
      mockPasswordUtils.validatePasswordPolicy.mockReturnValue({ isValid: true, errors: [] });
      mockPasswordUtils.hashPassword.mockResolvedValue('newHash');
      mockPrisma.user.update.mockResolvedValue({} as any);

      // Act
      const result = await authService.changePassword(userId, currentPassword, newPassword);

      // Assert
      expect(result.success).toBe(true);
      expect(mockPasswordUtils.verifyPassword).toHaveBeenCalledWith(currentPassword, 'oldHash');
      expect(mockPasswordUtils.hashPassword).toHaveBeenCalledWith(newPassword);
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { passwordHash: 'newHash' },
      });
    });

    it('should throw error for incorrect current password', async () => {
      // Arrange
      const mockUser = { passwordHash: 'oldHash' };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser as any);
      mockPasswordUtils.verifyPassword.mockResolvedValue(false);

      // Act & Assert
      await expect(authService.changePassword(userId, currentPassword, newPassword)).rejects.toThrow(
        new AppError('Current password is incorrect', 400, 'INVALID_CURRENT_PASSWORD')
      );
    });
  });
});