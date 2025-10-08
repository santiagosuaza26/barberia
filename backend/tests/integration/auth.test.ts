/// <reference types="jest" />

/**
 * Authentication Integration Tests
 * Tests for authentication endpoints
 */

import request from 'supertest';
import app from '../../src/app';

const expressApp = app.app;

describe('Authentication Endpoints', () => {
  const API_BASE = '/api/v1/auth';

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1234567890',
        document: '12345678',
        password: 'SecurePass123',
        confirmPassword: 'SecurePass123',
        acceptTerms: true,
        role: 'client',
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/register`)
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.userId).toBeDefined();
      expect(response.body.message).toBe('Usuario registrado exitosamente');
    });

    it('should return error for invalid email', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'invalid-email',
        password: 'SecurePass123',
        confirmPassword: 'SecurePass123',
        acceptTerms: true,
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/register`)
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });

    it('should return error for weak password', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: '123',
        confirmPassword: '123',
        acceptTerms: true,
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/register`)
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });

    it('should return error for password mismatch', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: 'SecurePass123',
        confirmPassword: 'DifferentPass123',
        acceptTerms: true,
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/register`)
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeAll(async () => {
      // Register a test user first
      const userData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test.user@example.com',
        password: 'SecurePass123',
        confirmPassword: 'SecurePass123',
        acceptTerms: true,
        role: 'client',
      };

      await request(expressApp)
        .post(`${API_BASE}/register`)
        .send(userData);
    });

    it('should login successfully with valid credentials', async () => {
      const loginData = {
        email: 'test.user@example.com',
        password: 'SecurePass123',
        rememberMe: false,
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/login`)
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.tokens.accessToken).toBeDefined();
      expect(response.body.data.tokens.refreshToken).toBeDefined();
      expect(response.body.message).toBe('Inicio de sesión exitoso');
    });

    it('should return error for invalid credentials', async () => {
      const loginData = {
        email: 'test.user@example.com',
        password: 'WrongPassword',
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/login`)
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('INVALID_CREDENTIALS');
    });

    it('should return error for missing email', async () => {
      const loginData = {
        password: 'SecurePass123',
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/login`)
        .send(loginData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });
  });

  describe('POST /api/v1/auth/forgot-password', () => {
    it('should initiate password reset successfully', async () => {
      const resetData = {
        email: 'test.user@example.com',
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/forgot-password`)
        .send(resetData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Si el correo existe');
    });

    it('should return error for invalid email format', async () => {
      const resetData = {
        email: 'invalid-email',
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/forgot-password`)
        .send(resetData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/v1/auth/refresh-token', () => {
    let refreshToken: string;

    beforeAll(async () => {
      // Login to get refresh token
      const loginData = {
        email: 'test.user@example.com',
        password: 'SecurePass123',
      };

      const loginResponse = await request(expressApp)
        .post(`${API_BASE}/login`)
        .send(loginData);

      refreshToken = loginResponse.body.data.tokens.refreshToken;
    });

    it('should refresh token successfully', async () => {
      const refreshData = {
        refreshToken,
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/refresh-token`)
        .send(refreshData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.expiresIn).toBeDefined();
      expect(response.body.message).toBe('Token refrescado exitosamente');
    });

    it('should return error for invalid refresh token', async () => {
      const refreshData = {
        refreshToken: 'invalid-refresh-token',
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/refresh-token`)
        .send(refreshData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/auth/verify-token', () => {
    let accessToken: string;

    beforeAll(async () => {
      // Login to get access token
      const loginData = {
        email: 'test.user@example.com',
        password: 'SecurePass123',
      };

      const loginResponse = await request(expressApp)
        .post(`${API_BASE}/login`)
        .send(loginData);

      accessToken = loginResponse.body.data.tokens.accessToken;
    });

    it('should verify valid token successfully', async () => {
      const response = await request(expressApp)
        .get(`${API_BASE}/verify-token`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.message).toBe('Token válido');
    });

    it('should return error for missing token', async () => {
      const response = await request(expressApp)
        .get(`${API_BASE}/verify-token`)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('TOKEN_MISSING');
    });

    it('should return error for invalid token', async () => {
      const response = await request(expressApp)
        .get(`${API_BASE}/verify-token`)
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    let accessToken: string;

    beforeAll(async () => {
      // Login to get access token
      const loginData = {
        email: 'test.user@example.com',
        password: 'SecurePass123',
      };

      const loginResponse = await request(expressApp)
        .post(`${API_BASE}/login`)
        .send(loginData);

      accessToken = loginResponse.body.data.tokens.accessToken;
    });

    it('should logout successfully', async () => {
      const response = await request(expressApp)
        .post(`${API_BASE}/logout`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Sesión cerrada exitosamente');
    });
  });

  describe('POST /api/v1/auth/change-password', () => {
    let accessToken: string;

    beforeAll(async () => {
      // Login to get access token
      const loginData = {
        email: 'test.user@example.com',
        password: 'SecurePass123',
      };

      const loginResponse = await request(expressApp)
        .post(`${API_BASE}/login`)
        .send(loginData);

      accessToken = loginResponse.body.data.tokens.accessToken;
    });

    it('should change password successfully', async () => {
      const changeData = {
        currentPassword: 'SecurePass123',
        newPassword: 'NewSecurePass123',
        confirmNewPassword: 'NewSecurePass123',
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/change-password`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(changeData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Contraseña cambiada exitosamente');
    });

    it('should return error for password mismatch', async () => {
      const changeData = {
        currentPassword: 'SecurePass123',
        newPassword: 'NewSecurePass123',
        confirmNewPassword: 'DifferentPass123',
      };

      const response = await request(expressApp)
        .post(`${API_BASE}/change-password`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(changeData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });
  });
});