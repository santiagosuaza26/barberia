/**
 * Security Configuration
 * Centralized security settings for the application
 */

import rateLimit, { Options as RateLimitOptions } from 'express-rate-limit';
import cors from 'cors';
import { CorsOptions } from 'cors';

export const securityConfig = {
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET ?? 'fallback-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
    issuer: process.env.JWT_ISSUER ?? 'barberconnect-api',
    audience: process.env.JWT_AUDIENCE ?? 'barberconnect-clients',
  },

  // Password Configuration
  password: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false,
  },

  // Rate Limiting Configuration
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10), // limit each IP to 100 requests per windowMs
    message: {
      error: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: process.env.RATE_LIMIT_SKIP_SUCCESSFUL_REQUESTS === 'true',
    skip: (req: any) => {
      // Skip rate limiting for health checks
      return req.path === '/health';
    },
  },

  // CORS Configuration
  cors: {
    origin: (origin: any, callback: any) => {
      const allowedOrigins = process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'];

      // Allow requests with no origin (mobile apps, etc.)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error('No permitido por CORS'), false);
      }
    },
    credentials: process.env.CORS_CREDENTIALS === 'true',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
  } as CorsOptions,

  // Helmet Security Headers
  helmet: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  },

  // File Upload Security
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10), // 5MB
    allowedTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp'
    ],
    uploadDir: process.env.UPLOAD_DIR || 'uploads/',
  },

  // Session Security
  session: {
    maxAttempts: 3,
    lockoutDuration: 15, // minutes
    resetTokenExpiry: 60, // minutes
  },

  // API Security
  api: {
    maxPageSize: parseInt(process.env.MAX_PAGE_SIZE || '100', 10),
    defaultPageSize: parseInt(process.env.DEFAULT_PAGE_SIZE || '10', 10),
  },
};