// BarberConnect - Configuration Module

// Configuración global de la aplicación
const AppConfig = {
    // URLs de la API
    API: {
        BASE_URL: 'http://localhost:3001/api/v1',
        TIMEOUT: 10000, // 10 segundos
        RETRY_ATTEMPTS: 3
    },

    // Configuración de autenticación
    AUTH: {
        TOKEN_KEY: 'auth_token',
        REFRESH_TOKEN_KEY: 'refresh_token',
        USER_SESSION_KEY: 'user_session',
        TOKEN_EXPIRY_BUFFER: 5 * 60 * 1000, // 5 minutos en milisegundos
    },

    // Configuración de UI
    UI: {
        NOTIFICATION_DURATION: 5000,
        LOADING_DELAY: 300,
        ANIMATION_DURATION: 300,
    },

    // Configuración de paginación
    PAGINATION: {
        DEFAULT_PAGE_SIZE: 10,
        MAX_PAGE_SIZE: 100,
    },

    // Estados de la aplicación
    STATES: {
        IDLE: 'idle',
        LOADING: 'loading',
        SUCCESS: 'success',
        ERROR: 'error'
    },

    // Roles de usuario
    USER_ROLES: {
        CLIENT: 'client',
        BARBER: 'barber',
        ADMIN: 'admin',
        SUPER_ADMIN: 'super_admin'
    },

    // Estados de citas
    APPOINTMENT_STATUS: {
        PENDING: 'PENDING',
        CONFIRMED: 'CONFIRMED',
        IN_PROGRESS: 'IN_PROGRESS',
        COMPLETED: 'COMPLETED',
        CANCELLED: 'CANCELLED'
    },

    // Categorías de servicios
    SERVICE_CATEGORIES: {
        HAIRCUT: 'haircut',
        BEARD: 'beard',
        COLORING: 'coloring',
        TREATMENT: 'treatment',
        STYLING: 'styling'
    }
};

// Función para obtener configuración específica del entorno
function getConfig() {
    const hostname = window.location.hostname;
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
    
    return {
        ...AppConfig,
        ENV: isLocal ? 'development' : 'production',
        DEBUG: isLocal,
        API_BASE_URL: isLocal ? AppConfig.API.BASE_URL : 'https://tu-dominio.com/api/v1'
    };
}

// Función para validar configuración
function validateConfig() {
    const errors = [];
    
    if (!AppConfig.API.BASE_URL) {
        errors.push('API_BASE_URL no está configurada');
    }
    
    if (AppConfig.API.TIMEOUT < 1000) {
        errors.push('API_TIMEOUT debe ser al menos 1000ms');
    }
    
    if (errors.length > 0) {
        console.error('Errores de configuración:', errors);
        return false;
    }
    
    return true;
}

// Inicializar configuración
if (validateConfig()) {
    console.log('✅ Configuración válida');
    console.log('🔧 Entorno:', getConfig().ENV);
} else {
    console.error('❌ Error en configuración de la aplicación');
}

// Exportar configuración global
window.AppConfig = AppConfig;
window.getConfig = getConfig;