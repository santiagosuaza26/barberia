"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.securityConfig = void 0;
exports.securityConfig = {
    jwt: {
        secret: process.env.JWT_SECRET ?? 'fallback-secret-change-in-production',
        expiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
        issuer: process.env.JWT_ISSUER ?? 'barberconnect-api',
        audience: process.env.JWT_AUDIENCE ?? 'barberconnect-clients',
    },
    password: {
        bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: false,
    },
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
        max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
        message: {
            error: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.',
        },
        standardHeaders: true,
        legacyHeaders: false,
        skipSuccessfulRequests: process.env.RATE_LIMIT_SKIP_SUCCESSFUL_REQUESTS === 'true',
        skip: (req) => {
            return req.path === '/health';
        },
    },
    cors: {
        origin: (origin, callback) => {
            const allowedOrigins = process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'];
            if (!origin)
                return callback(null, true);
            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            else {
                return callback(new Error('No permitido por CORS'), false);
            }
        },
        credentials: process.env.CORS_CREDENTIALS === 'true',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
        exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
    },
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
    upload: {
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
        allowedTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp'
        ],
        uploadDir: process.env.UPLOAD_DIR || 'uploads/',
    },
    session: {
        maxAttempts: 3,
        lockoutDuration: 15,
        resetTokenExpiry: 60,
    },
    api: {
        maxPageSize: parseInt(process.env.MAX_PAGE_SIZE || '100', 10),
        defaultPageSize: parseInt(process.env.DEFAULT_PAGE_SIZE || '10', 10),
    },
};
//# sourceMappingURL=security.config.js.map