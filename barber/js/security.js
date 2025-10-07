// BarberConnect - Security & Authentication System

// Security Configuration
const SecurityConfig = {
    // JWT Configuration
    jwt: {
        secret: 'cavalheiro-barberconnect-secret-key-2025', // En producción, usar variable de entorno
        expiresIn: '24h',
        refreshTokenExpiresIn: '7d',
        issuer: 'barberconnect-api',
        audience: 'barberconnect-client'
    },

    // Password Security
    password: {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: false,
        maxAge: 90, // días
        preventReuse: 5 // últimas contraseñas
    },

    // Session Security
    session: {
        maxAttempts: 3,
        lockoutDuration: 15, // minutos
        sessionTimeout: 60, // minutos de inactividad
        extendOnActivity: true,
        secureCookies: true,
        httpOnlyCookies: true
    },

    // Rate Limiting
    rateLimit: {
        loginAttempts: {
            windowMs: 15 * 60 * 1000, // 15 minutos
            maxAttempts: 5
        },
        apiRequests: {
            windowMs: 60 * 1000, // 1 minuto
            maxRequests: 100
        }
    },

    // CORS Configuration
    cors: {
        allowedOrigins: [
            'http://localhost:3000',
            'https://barberconnect.com',
            'https://www.barberconnect.com'
        ],
        allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
        credentials: true
    }
};

// User Roles and Permissions
const UserRoles = {
    CLIENT: 'client',
    BARBER: 'barber',
    ADMIN: 'admin',
    SUPER_ADMIN: 'super_admin'
};

const Permissions = {
    // Client Permissions
    CLIENT_READ: 'client:read',
    CLIENT_WRITE: 'client:write',
    APPOINTMENT_READ: 'appointment:read',
    APPOINTMENT_WRITE: 'appointment:write',

    // Barber Permissions
    BARBER_READ: 'barber:read',
    BARBER_WRITE: 'barber:write',
    BARBER_APPOINTMENTS: 'barber:appointments',
    BARBER_INVENTORY: 'barber:inventory',
    BARBER_REPORTS: 'barber:reports',

    // Admin Permissions
    ADMIN_READ: 'admin:read',
    ADMIN_WRITE: 'admin:write',
    ADMIN_USERS: 'admin:users',
    ADMIN_APPOINTMENTS: 'admin:appointments',
    ADMIN_INVENTORY: 'admin:inventory',
    ADMIN_BILLING: 'admin:billing',
    ADMIN_REPORTS: 'admin:reports',
    ADMIN_SETTINGS: 'admin:settings',

    // Super Admin Permissions
    SUPER_ADMIN_ALL: 'super_admin:*'
};

const RolePermissions = {
    [UserRoles.CLIENT]: [
        Permissions.CLIENT_READ,
        Permissions.CLIENT_WRITE,
        Permissions.APPOINTMENT_READ,
        Permissions.APPOINTMENT_WRITE
    ],

    [UserRoles.BARBER]: [
        Permissions.BARBER_READ,
        Permissions.BARBER_WRITE,
        Permissions.BARBER_APPOINTMENTS,
        Permissions.BARBER_INVENTORY,
        Permissions.BARBER_REPORTS,
        Permissions.CLIENT_READ,
        Permissions.APPOINTMENT_READ
    ],

    [UserRoles.ADMIN]: [
        Permissions.ADMIN_READ,
        Permissions.ADMIN_WRITE,
        Permissions.ADMIN_USERS,
        Permissions.ADMIN_APPOINTMENTS,
        Permissions.ADMIN_INVENTORY,
        Permissions.ADMIN_BILLING,
        Permissions.ADMIN_REPORTS,
        Permissions.ADMIN_SETTINGS,
        Permissions.BARBER_READ,
        Permissions.CLIENT_READ,
        Permissions.APPOINTMENT_READ
    ],

    [UserRoles.SUPER_ADMIN]: [
        Permissions.SUPER_ADMIN_ALL
    ]
};

// Security Utilities Class
class SecurityManager {
    constructor() {
        this.failedAttempts = new Map();
        this.lockedAccounts = new Map();
        this.activeTokens = new Set();
        this.rateLimiters = new Map();
        this.init();
    }

    init() {
        // Cargar datos de seguridad desde localStorage (simulación)
        this.loadSecurityData();

        // Configurar limpieza automática
        this.setupAutoCleanup();

        // Configurar listeners de eventos
        this.setupEventListeners();
    }

    // JWT Token Management
    generateToken(payload, options = {}) {
        const header = {
            alg: 'HS256',
            typ: 'JWT'
        };

        const now = Math.floor(Date.now() / 1000);
        const tokenPayload = {
            ...payload,
            iat: now,
            exp: now + (options.expiresIn || SecurityConfig.jwt.expiresIn),
            iss: SecurityConfig.jwt.issuer,
            aud: SecurityConfig.jwt.audience,
            jti: this.generateTokenId()
        };

        // Crear token (simulación - en producción usar librería JWT real)
        const encodedHeader = btoa(JSON.stringify(header));
        const encodedPayload = btoa(JSON.stringify(tokenPayload));
        const signature = this.generateSignature(encodedHeader + '.' + encodedPayload);

        const token = `${encodedHeader}.${encodedPayload}.${signature}`;

        // Registrar token activo
        this.activeTokens.add(token);

        return {
            token: token,
            expiresIn: tokenPayload.exp,
            tokenId: tokenPayload.jti
        };
    }

    verifyToken(token) {
        try {
            const [header, payload, signature] = token.split('.');

            // Verificar firma
            const expectedSignature = this.generateSignature(header + '.' + payload);
            if (signature !== expectedSignature) {
                throw new Error('Invalid token signature');
            }

            // Decodificar payload
            const tokenPayload = JSON.parse(atob(payload));

            // Verificar expiración
            const now = Math.floor(Date.now() / 1000);
            if (tokenPayload.exp < now) {
                throw new Error('Token expired');
            }

            // Verificar si token está activo
            if (!this.activeTokens.has(token)) {
                throw new Error('Token revoked');
            }

            return {
                valid: true,
                payload: tokenPayload
            };
        } catch (error) {
            return {
                valid: false,
                error: error.message
            };
        }
    }

    revokeToken(token) {
        this.activeTokens.delete(token);
        this.saveSecurityData();
    }

    revokeAllUserTokens(userId) {
        // En producción, mantener lista de tokens por usuario
        this.saveSecurityData();
    }

    // Password Security
    validatePassword(password) {
        const errors = [];

        if (password.length < SecurityConfig.password.minLength) {
            errors.push(`La contraseña debe tener al menos ${SecurityConfig.password.minLength} caracteres`);
        }

        if (SecurityConfig.password.requireUppercase && !/[A-Z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una letra mayúscula');
        }

        if (SecurityConfig.password.requireLowercase && !/[a-z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una letra minúscula');
        }

        if (SecurityConfig.password.requireNumbers && !/\d/.test(password)) {
            errors.push('La contraseña debe contener al menos un número');
        }

        if (SecurityConfig.password.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            errors.push('La contraseña debe contener al menos un carácter especial');
        }

        return {
            valid: errors.length === 0,
            errors: errors,
            strength: this.calculatePasswordStrength(password)
        };
    }

    calculatePasswordStrength(password) {
        let strength = 0;

        if (password.length >= 8) strength += 1;
        if (password.length >= 12) strength += 1;
        if (/[a-z]/.test(password)) strength += 1;
        if (/[A-Z]/.test(password)) strength += 1;
        if (/[0-9]/.test(password)) strength += 1;
        if (/[^A-Za-z0-9]/.test(password)) strength += 1;

        return {
            score: strength,
            label: strength <= 2 ? 'Muy débil' : strength <= 3 ? 'Débil' : strength <= 4 ? 'Media' : strength <= 5 ? 'Fuerte' : 'Muy fuerte',
            class: strength <= 2 ? 'very-weak' : strength <= 3 ? 'weak' : strength <= 4 ? 'medium' : strength <= 5 ? 'strong' : 'very-strong'
        };
    }

    hashPassword(password) {
        // En producción, usar bcrypt u otro algoritmo seguro
        // Por ahora, simulación de hash
        return btoa(password + SecurityConfig.jwt.secret).substring(0, 32);
    }

    verifyPassword(password, hash) {
        // En producción, usar bcrypt.compare
        const hashedPassword = this.hashPassword(password);
        return hashedPassword === hash;
    }

    // Account Security
    recordFailedAttempt(identifier) {
        const key = `failed_attempts_${identifier}`;
        const attempts = this.getFailedAttempts(identifier) + 1;

        this.failedAttempts.set(key, {
            count: attempts,
            lastAttempt: Date.now(),
            locked: attempts >= SecurityConfig.session.maxAttempts
        });

        if (attempts >= SecurityConfig.session.maxAttempts) {
            this.lockAccount(identifier);
        }

        this.saveSecurityData();
        return attempts >= SecurityConfig.session.maxAttempts;
    }

    getFailedAttempts(identifier) {
        const key = `failed_attempts_${identifier}`;
        const attempts = this.failedAttempts.get(key);
        return attempts ? attempts.count : 0;
    }

    lockAccount(identifier) {
        const lockExpiry = Date.now() + (SecurityConfig.session.lockoutDuration * 60 * 1000);

        this.lockedAccounts.set(identifier, {
            lockedAt: Date.now(),
            expiresAt: lockExpiry,
            reason: 'Too many failed login attempts'
        });

        this.saveSecurityData();
    }

    isAccountLocked(identifier) {
        const lockInfo = this.lockedAccounts.get(identifier);

        if (!lockInfo) return false;

        if (Date.now() > lockInfo.expiresAt) {
            this.unlockAccount(identifier);
            return false;
        }

        return true;
    }

    unlockAccount(identifier) {
        this.lockedAccounts.delete(identifier);
        this.failedAttempts.delete(`failed_attempts_${identifier}`);
        this.saveSecurityData();
    }

    // Rate Limiting
    checkRateLimit(identifier, type = 'login') {
        const config = SecurityConfig.rateLimit[type + 'Attempts'] || SecurityConfig.rateLimit.loginAttempts;
        const key = `ratelimit_${type}_${identifier}`;

        const now = Date.now();
        const limiter = this.rateLimiters.get(key) || { count: 0, resetTime: now + config.windowMs };

        // Resetear contador si expiró la ventana
        if (now > limiter.resetTime) {
            limiter.count = 0;
            limiter.resetTime = now + config.windowMs;
        }

        limiter.count++;

        if (limiter.count > config.maxAttempts) {
            this.rateLimiters.set(key, limiter);
            this.saveSecurityData();
            return false; // Rate limit excedido
        }

        this.rateLimiters.set(key, limiter);
        return true; // Dentro del límite
    }

    // Permission Management
    hasPermission(userRole, permission) {
        const rolePermissions = RolePermissions[userRole] || [];

        // Super admin tiene todos los permisos
        if (userRole === UserRoles.SUPER_ADMIN) {
            return true;
        }

        return rolePermissions.includes(permission) || rolePermissions.includes('*');
    }

    getUserPermissions(userRole) {
        return RolePermissions[userRole] || [];
    }

    // Session Management
    createSession(user, token) {
        const sessionId = this.generateSessionId();
        const session = {
            sessionId: sessionId,
            userId: user.id,
            token: token,
            createdAt: Date.now(),
            lastActivity: Date.now(),
            expiresAt: Date.now() + (SecurityConfig.session.sessionTimeout * 60 * 1000)
        };

        // En producción, guardar en servidor
        localStorage.setItem(`session_${sessionId}`, JSON.stringify(session));

        return session;
    }

    validateSession(sessionId) {
        const sessionKey = `session_${sessionId}`;
        const sessionData = localStorage.getItem(sessionKey);

        if (!sessionData) {
            return { valid: false, error: 'Session not found' };
        }

        try {
            const session = JSON.parse(sessionData);

            // Verificar expiración
            if (Date.now() > session.expiresAt) {
                this.destroySession(sessionId);
                return { valid: false, error: 'Session expired' };
            }

            // Actualizar última actividad
            session.lastActivity = Date.now();
            localStorage.setItem(sessionKey, JSON.stringify(session));

            return { valid: true, session: session };
        } catch (error) {
            return { valid: false, error: 'Invalid session data' };
        }
    }

    destroySession(sessionId) {
        localStorage.removeItem(`session_${sessionId}`);
    }

    extendSession(sessionId) {
        const sessionKey = `session_${sessionId}`;
        const sessionData = localStorage.getItem(sessionKey);

        if (sessionData) {
            try {
                const session = JSON.parse(sessionData);
                session.lastActivity = Date.now();
                session.expiresAt = Date.now() + (SecurityConfig.session.sessionTimeout * 60 * 1000);
                localStorage.setItem(sessionKey, JSON.stringify(session));
            } catch (error) {
                console.error('Error extending session:', error);
            }
        }
    }

    // Utility Functions
    generateTokenId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    generateSessionId() {
        return 'sess_' + Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    generateSignature(data) {
        // En producción, usar crypto.subtle o librería dedicada
        let hash = 0;
        for (let i = 0; i < data.length; i++) {
            const char = data.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convertir a 32-bit
        }
        return Math.abs(hash).toString(16);
    }

    // Data Persistence
    saveSecurityData() {
        const securityData = {
            failedAttempts: Array.from(this.failedAttempts.entries()),
            lockedAccounts: Array.from(this.lockedAccounts.entries()),
            activeTokens: Array.from(this.activeTokens),
            rateLimiters: Array.from(this.rateLimiters.entries())
        };

        localStorage.setItem('barberconnect_security', JSON.stringify(securityData));
    }

    loadSecurityData() {
        try {
            const data = localStorage.getItem('barberconnect_security');
            if (data) {
                const securityData = JSON.parse(data);

                this.failedAttempts = new Map(securityData.failedAttempts || []);
                this.lockedAccounts = new Map(securityData.lockedAccounts || []);
                this.activeTokens = new Set(securityData.activeTokens || []);
                this.rateLimiters = new Map(securityData.rateLimiters || []);
            }
        } catch (error) {
            console.error('Error loading security data:', error);
        }
    }

    // Auto Cleanup
    setupAutoCleanup() {
        // Limpiar sesiones expiradas cada minuto
        setInterval(() => {
            this.cleanupExpiredSessions();
            this.cleanupExpiredLocks();
        }, 60000);
    }

    cleanupExpiredSessions() {
        // En producción, limpiar sesiones del servidor
        const expiredSessions = [];

        // Simulación de limpieza
        if (expiredSessions.length > 0) {
            console.log(`Limpiadas ${expiredSessions.length} sesiones expiradas`);
        }
    }

    cleanupExpiredLocks() {
        const now = Date.now();
        const expiredLocks = [];

        this.lockedAccounts.forEach((lockInfo, identifier) => {
            if (now > lockInfo.expiresAt) {
                expiredLocks.push(identifier);
            }
        });

        expiredLocks.forEach(identifier => {
            this.unlockAccount(identifier);
        });

        if (expiredLocks.length > 0) {
            console.log(`Desbloqueadas ${expiredLocks.length} cuentas`);
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Detectar actividad del usuario para extender sesión
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, () => {
                this.handleUserActivity();
            }, { passive: true });
        });
    }

    handleUserActivity() {
        // En producción, extender sesión en el servidor
        const currentSession = this.getCurrentSession();
        if (currentSession && SecurityConfig.session.extendOnActivity) {
            this.extendSession(currentSession.sessionId);
        }
    }

    getCurrentSession() {
        // En producción, obtener sesión del servidor
        return null;
    }
}

// Route Protection Middleware
class RouteProtector {
    constructor(securityManager) {
        this.securityManager = securityManager;
    }

    requireAuth(requiredRole = null, requiredPermission = null) {
        return (req, res, next) => {
            // Obtener token de la solicitud
            const token = this.getTokenFromRequest(req);

            if (!token) {
                return this.handleUnauthorized(res, 'Token no proporcionado');
            }

            // Verificar token
            const tokenValidation = this.securityManager.verifyToken(token);

            if (!tokenValidation.valid) {
                return this.handleUnauthorized(res, tokenValidation.error);
            }

            // Verificar rol si es requerido
            if (requiredRole && tokenValidation.payload.role !== requiredRole) {
                return this.handleForbidden(res, 'Rol insuficiente');
            }

            // Verificar permiso si es requerido
            if (requiredPermission && !this.securityManager.hasPermission(tokenValidation.payload.role, requiredPermission)) {
                return this.handleForbidden(res, 'Permisos insuficientes');
            }

            // Agregar información del usuario a la solicitud
            req.user = tokenValidation.payload;

            next();
        };
    }

    requireAnyRole(allowedRoles = []) {
        return (req, res, next) => {
            const token = this.getTokenFromRequest(req);

            if (!token) {
                return this.handleUnauthorized(res, 'Token no proporcionado');
            }

            const tokenValidation = this.securityManager.verifyToken(token);

            if (!tokenValidation.valid) {
                return this.handleUnauthorized(res, tokenValidation.error);
            }

            if (!allowedRoles.includes(tokenValidation.payload.role)) {
                return this.handleForbidden(res, 'Rol no autorizado');
            }

            req.user = tokenValidation.payload;
            next();
        };
    }

    requirePermission(permission) {
        return (req, res, next) => {
            const token = this.getTokenFromRequest(req);

            if (!token) {
                return this.handleUnauthorized(res, 'Token no proporcionado');
            }

            const tokenValidation = this.securityManager.verifyToken(token);

            if (!tokenValidation.valid) {
                return this.handleUnauthorized(res, tokenValidation.error);
            }

            if (!this.securityManager.hasPermission(tokenValidation.payload.role, permission)) {
                return this.handleForbidden(res, 'Permisos insuficientes');
            }

            req.user = tokenValidation.payload;
            next();
        };
    }

    getTokenFromRequest(req) {
        // En producción, obtener token del header Authorization
        return req.headers.authorization?.replace('Bearer ', '') ||
               req.query.token ||
               req.body.token ||
               localStorage.getItem('auth_token');
    }

    handleUnauthorized(res, message) {
        const error = {
            error: 'Unauthorized',
            message: message,
            code: 401
        };

        if (typeof res === 'function') {
            // Express.js response
            res.status(401).json(error);
        } else {
            // Client-side handling
            notifications.error(`Acceso denegado: ${message}`);
            // Redirigir al login
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        }

        return error;
    }

    handleForbidden(res, message) {
        const error = {
            error: 'Forbidden',
            message: message,
            code: 403
        };

        if (typeof res === 'function') {
            res.status(403).json(error);
        } else {
            notifications.error(`Acceso prohibido: ${message}`);
        }

        return error;
    }
}

// Password Recovery System
class PasswordRecovery {
    constructor(securityManager) {
        this.securityManager = securityManager;
        this.recoveryTokens = new Map();
    }

    generateRecoveryToken(email) {
        const token = this.securityManager.generateTokenId();
        const expiry = Date.now() + (24 * 60 * 60 * 1000); // 24 horas

        this.recoveryTokens.set(token, {
            email: email,
            createdAt: Date.now(),
            expiresAt: expiry,
            used: false
        });

        return token;
    }

    validateRecoveryToken(token) {
        const tokenInfo = this.recoveryTokens.get(token);

        if (!tokenInfo) {
            return { valid: false, error: 'Token inválido' };
        }

        if (Date.now() > tokenInfo.expiresAt) {
            this.recoveryTokens.delete(token);
            return { valid: false, error: 'Token expirado' };
        }

        if (tokenInfo.used) {
            return { valid: false, error: 'Token ya utilizado' };
        }

        return { valid: true, email: tokenInfo.email };
    }

    markTokenAsUsed(token) {
        const tokenInfo = this.recoveryTokens.get(token);
        if (tokenInfo) {
            tokenInfo.used = true;
        }
    }

    sendRecoveryEmail(email, token) {
        // En producción, enviar email real
        const recoveryLink = `${window.location.origin}/reset-password.html?token=${token}`;

        console.log(`Enviando email de recuperación a ${email}`);
        console.log(`Link de recuperación: ${recoveryLink}`);

        // Simulación de envío
        notifications.success('Email de recuperación enviado. Revisa tu bandeja de entrada.');

        return { success: true, message: 'Recovery email sent' };
    }
}

// Crear instancia global del sistema de seguridad
const securityManager = new SecurityManager();
const routeProtector = new RouteProtector(securityManager);
const passwordRecovery = new PasswordRecovery(securityManager);

// Funciones globales para uso en la aplicación
window.SecurityManager = securityManager;
window.RouteProtector = routeProtector;
window.PasswordRecovery = passwordRecovery;
window.UserRoles = UserRoles;
window.Permissions = Permissions;

// Auto-inicialización
document.addEventListener('DOMContentLoaded', function() {
    // Configurar protección automática de rutas
    setupRouteProtection();

    // Configurar manejo de sesiones
    setupSessionManagement();

    // Configurar recuperación de contraseñas
    setupPasswordRecovery();
});

// Protección automática de rutas
function setupRouteProtection() {
    // En producción, proteger rutas automáticamente basado en la URL actual
    const currentPath = window.location.pathname;

    // Definir rutas protegidas y sus requisitos
    const protectedRoutes = {
        'client-dashboard.html': [UserRoles.CLIENT, UserRoles.BARBER, UserRoles.ADMIN, UserRoles.SUPER_ADMIN],
        'barber-dashboard.html': [UserRoles.BARBER, UserRoles.ADMIN, UserRoles.SUPER_ADMIN],
        'admin-dashboard.html': [UserRoles.ADMIN, UserRoles.SUPER_ADMIN]
    };

    const routeRequirements = protectedRoutes[currentPath.split('/').pop()];

    if (routeRequirements) {
        // Verificar autenticación y autorización
        const token = localStorage.getItem('auth_token');

        if (!token) {
            notifications.error('Debes iniciar sesión para acceder a esta página');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }

        const tokenValidation = securityManager.verifyToken(token);

        if (!tokenValidation.valid) {
            notifications.error('Sesión inválida. Por favor, inicia sesión nuevamente.');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }

        if (!routeRequirements.includes(tokenValidation.payload.role)) {
            notifications.error('No tienes permisos para acceder a esta página');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return;
        }

        // Actualizar última actividad
        securityManager.handleUserActivity();
    }
}

// Gestión de sesiones
function setupSessionManagement() {
    // Verificar sesión periódicamente
    setInterval(() => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            const validation = securityManager.verifyToken(token);
            if (!validation.valid) {
                handleSessionExpired();
            }
        }
    }, 60000); // Cada minuto
}

// Manejar sesión expirada
function handleSessionExpired() {
    notifications.warning('Tu sesión ha expirado. Redirigiendo al inicio de sesión...');

    // Limpiar datos de sesión
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_session');

    setTimeout(() => {
        window.location.href = 'login.html';
    }, 3000);
}

// Configurar recuperación de contraseñas
function setupPasswordRecovery() {
    // Mejorar formulario de recuperación existente
    const forgotPasswordForm = document.getElementById('forgot-password-form');
    const resetPasswordForm = document.getElementById('reset-password-form');

    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }

    if (resetPasswordForm) {
        resetPasswordForm.addEventListener('submit', handleResetPassword);
    }
}

// Manejar olvido de contraseña
function handleForgotPassword(e) {
    e.preventDefault();

    const email = e.target.querySelector('input[type="email"]').value;

    if (!email) {
        notifications.error('Por favor, ingresa tu correo electrónico');
        return;
    }

    // Verificar rate limiting
    if (!securityManager.checkRateLimit(email, 'password-recovery')) {
        notifications.error('Demasiados intentos de recuperación. Intenta más tarde.');
        return;
    }

    // Generar token de recuperación
    const recoveryToken = passwordRecovery.generateRecoveryToken(email);

    // Enviar email
    const result = passwordRecovery.sendRecoveryEmail(email, recoveryToken);

    if (result.success) {
        // Mostrar instrucciones
        showRecoveryInstructions(email);
    }
}

// Mostrar instrucciones de recuperación
function showRecoveryInstructions(email) {
    // En producción, mostrar modal con instrucciones
    notifications.info('Revisa tu correo electrónico para continuar con la recuperación de contraseña');
}

// Manejar reset de contraseña
function handleResetPassword(e) {
    e.preventDefault();

    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (!token) {
        notifications.error('Token de recuperación inválido');
        return;
    }

    const newPassword = e.target.querySelector('input[type="password"]').value;
    const confirmPassword = e.target.querySelector('input[name="confirmPassword"]').value;

    if (newPassword !== confirmPassword) {
        notifications.error('Las contraseñas no coinciden');
        return;
    }

    // Validar contraseña
    const passwordValidation = securityManager.validatePassword(newPassword);
    if (!passwordValidation.valid) {
        notifications.error(passwordValidation.errors.join('<br>'));
        return;
    }

    // Validar token de recuperación
    const tokenValidation = passwordRecovery.validateRecoveryToken(token);
    if (!tokenValidation.valid) {
        notifications.error(tokenValidation.error);
        return;
    }

    // Resetear contraseña (simulación)
    setTimeout(() => {
        passwordRecovery.markTokenAsUsed(token);
        notifications.success('Contraseña actualizada exitosamente. Ya puedes iniciar sesión.');

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    }, 1500);
}

// Funciones de utilidad para la aplicación
function requireAuth(roles = []) {
    return routeProtector.requireAnyRole(roles);
}

function requirePermission(permission) {
    return routeProtector.requirePermission(permission);
}

function checkUserPermission(permission) {
    const token = localStorage.getItem('auth_token');
    if (!token) return false;

    const validation = securityManager.verifyToken(token);
    if (!validation.valid) return false;

    return securityManager.hasPermission(validation.payload.role, permission);
}

function getCurrentUser() {
    const token = localStorage.getItem('auth_token');
    if (!token) return null;

    const validation = securityManager.verifyToken(token);
    return validation.valid ? validation.payload : null;
}

function logoutSecure() {
    const currentUser = getCurrentUser();

    if (currentUser) {
        // Revocar tokens del usuario
        securityManager.revokeAllUserTokens(currentUser.id);
    }

    // Limpiar almacenamiento local
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_session');
    sessionStorage.clear();

    notifications.success('Sesión cerrada de forma segura');

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// Hacer funciones disponibles globalmente
window.requireAuth = requireAuth;
window.requirePermission = requirePermission;
window.checkUserPermission = checkUserPermission;
window.getCurrentUser = getCurrentUser;
window.logoutSecure = logoutSecure;
window.securityManager = securityManager;