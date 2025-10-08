/**
 * JWT Utility Functions
 * Handles JWT token creation, verification, and management
 */

import jwt from 'jsonwebtoken';
import { securityConfig } from '@/config/security.config';

export interface JWTPayload {
  id: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  iat?: number;
  exp?: number;
  iss?: string;
  aud?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export class JWTUtils {
  private static readonly SECRET: string = securityConfig.jwt.secret;
  private static readonly EXPIRES_IN: string = securityConfig.jwt.expiresIn;
  private static readonly REFRESH_EXPIRES_IN: string = securityConfig.jwt.refreshExpiresIn;
  private static readonly ISSUER: string = securityConfig.jwt.issuer;
  private static readonly AUDIENCE: string = securityConfig.jwt.audience;

  /**
   * Generate access token
   */
  public static generateAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp' | 'iss' | 'aud'>): string {
    const tokenPayload: JWTPayload = {
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      iss: this.ISSUER,
      aud: this.AUDIENCE,
    };

    return jwt.sign(tokenPayload, this.SECRET, {
      expiresIn: this.EXPIRES_IN as string,
      issuer: this.ISSUER,
      audience: this.AUDIENCE,
    } as jwt.SignOptions);
  }

  /**
   * Generate refresh token
   */
  public static generateRefreshToken(payload: Omit<JWTPayload, 'iat' | 'exp' | 'iss' | 'aud'>): string {
    const tokenPayload: JWTPayload = {
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      iss: this.ISSUER,
      aud: this.AUDIENCE,
    };

    return jwt.sign(tokenPayload, this.SECRET, {
      expiresIn: this.REFRESH_EXPIRES_IN as string,
      issuer: this.ISSUER,
      audience: this.AUDIENCE,
    } as jwt.SignOptions);
  }

  /**
   * Generate token pair (access + refresh)
   */
  public static generateTokenPair(payload: Omit<JWTPayload, 'iat' | 'exp' | 'iss' | 'aud'>): TokenPair {
    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    // Calculate expiration time (in seconds)
    const expiresIn = this.parseTimeToSeconds(this.EXPIRES_IN);

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  /**
   * Verify access token
   */
  public static verifyAccessToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.SECRET, {
        issuer: this.ISSUER,
        audience: this.AUDIENCE,
      }) as JWTPayload;
      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired access token');
    }
  }

  /**
   * Verify refresh token
   */
  public static verifyRefreshToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.SECRET, {
        issuer: this.ISSUER,
        audience: this.AUDIENCE,
      }) as JWTPayload;
      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }

  /**
   * Decode token without verification (for debugging)
   */
  public static decodeToken(token: string): JWTPayload | null {
    try {
      return jwt.decode(token) as JWTPayload;
    } catch (error) {
      return null;
    }
  }

  /**
   * Extract token from Authorization header
   */
  public static extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }

  /**
   * Check if token is expired
   */
  public static isTokenExpired(token: string): boolean {
    try {
      const decoded = this.decodeToken(token);
      if (!decoded || !decoded.exp) {
        return true;
      }
      return decoded.exp < Math.floor(Date.now() / 1000);
    } catch (error) {
      return true;
    }
  }

  /**
   * Get token expiration date
   */
  public static getTokenExpirationDate(token: string): Date | null {
    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) {
      return null;
    }
    return new Date(decoded.exp * 1000);
  }

  /**
   * Parse time string to seconds
   */
  private static parseTimeToSeconds(timeStr: string): number {
    const unit = timeStr.slice(-1);
    const value = parseInt(timeStr.slice(0, -1), 10);

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 60 * 60;
      case 'd': return value * 60 * 60 * 24;
      default: return value;
    }
  }

  /**
   * Generate password reset token
   */
  public static generatePasswordResetToken(email: string): string {
    const payload = {
      email,
      type: 'password_reset',
      iat: Math.floor(Date.now() / 1000),
    };

    return jwt.sign(payload, this.SECRET, {
      expiresIn: '1h',
      issuer: this.ISSUER,
      audience: this.AUDIENCE,
    });
  }

  /**
   * Verify password reset token
   */
  public static verifyPasswordResetToken(token: string): { email: string; valid: boolean } {
    try {
      const decoded = jwt.verify(token, this.SECRET, {
        issuer: this.ISSUER,
        audience: this.AUDIENCE,
      }) as any;

      if (decoded.type !== 'password_reset') {
        return { email: '', valid: false };
      }

      return { email: decoded.email, valid: true };
    } catch (error) {
      return { email: '', valid: false };
    }
  }
}