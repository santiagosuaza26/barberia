import { CorsOptions } from 'cors';
export declare const securityConfig: {
    jwt: {
        secret: string;
        expiresIn: string;
        refreshExpiresIn: string;
        issuer: string;
        audience: string;
    };
    password: {
        bcryptRounds: number;
        minLength: number;
        requireUppercase: boolean;
        requireLowercase: boolean;
        requireNumbers: boolean;
        requireSpecialChars: boolean;
    };
    rateLimit: {
        windowMs: number;
        max: number;
        message: {
            error: string;
        };
        standardHeaders: boolean;
        legacyHeaders: boolean;
        skipSuccessfulRequests: boolean;
        skip: (req: any) => boolean;
    };
    cors: CorsOptions;
    helmet: {
        contentSecurityPolicy: {
            directives: {
                defaultSrc: string[];
                styleSrc: string[];
                scriptSrc: string[];
                imgSrc: string[];
                connectSrc: string[];
                fontSrc: string[];
                objectSrc: string[];
                mediaSrc: string[];
                frameSrc: string[];
            };
        };
        crossOriginEmbedderPolicy: boolean;
        hsts: {
            maxAge: number;
            includeSubDomains: boolean;
            preload: boolean;
        };
    };
    upload: {
        maxFileSize: number;
        allowedTypes: string[];
        uploadDir: string;
    };
    session: {
        maxAttempts: number;
        lockoutDuration: number;
        resetTokenExpiry: number;
    };
    api: {
        maxPageSize: number;
        defaultPageSize: number;
    };
};
//# sourceMappingURL=security.config.d.ts.map