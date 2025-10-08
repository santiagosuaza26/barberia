// BarberConnect - API Client Module

class ApiClient {
    constructor() {
        // Configuración de la API
        this.baseURL = 'http://localhost:3001/api/v1';
        this.token = localStorage.getItem('auth_token');

        // Configuración de headers por defecto
        this.defaultHeaders = {
            'Content-Type': 'application/json',
        };

        // Actualizar headers si hay token
        if (this.token) {
            this.defaultHeaders['Authorization'] = `Bearer ${this.token}`;
        }
    }

    // Método genérico para hacer requests
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            method: options.method || 'GET',
            headers: {
                ...this.defaultHeaders,
                ...options.headers,
            },
        };

        // Agregar body si existe
        if (options.body) {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Error ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // Método para actualizar token
    setToken(token) {
        this.token = token;
        if (token) {
            this.defaultHeaders['Authorization'] = `Bearer ${token}`;
            localStorage.setItem('auth_token', token);
        } else {
            delete this.defaultHeaders['Authorization'];
            localStorage.removeItem('auth_token');
        }
    }

    // Método para limpiar autenticación
    clearAuth() {
        this.setToken(null);
    }

    // =====================================
    // ENDPOINTS DE AUTENTICACIÓN
    // =====================================

    // Login de usuario
    async login(credentials) {
        try {
            const response = await this.request('/auth/login', {
                method: 'POST',
                body: credentials,
            });

            if (response.token) {
                this.setToken(response.token);
            }

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Registro de usuario
    async register(userData) {
        try {
            const response = await this.request('/auth/register', {
                method: 'POST',
                body: userData,
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Recuperar contraseña
    async forgotPassword(email) {
        try {
            const response = await this.request('/auth/forgot-password', {
                method: 'POST',
                body: { email },
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Resetear contraseña
    async resetPassword(token, newPassword) {
        try {
            const response = await this.request('/auth/reset-password', {
                method: 'POST',
                body: { token, password: newPassword },
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Verificar token
    async verifyToken(token) {
        try {
            const response = await this.request('/auth/verify-token', {
                method: 'POST',
                body: { token },
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Refresh token
    async refreshToken() {
        try {
            const response = await this.request('/auth/refresh', {
                method: 'POST',
                body: { refreshToken: localStorage.getItem('refresh_token') },
            });

            if (response.token) {
                this.setToken(response.token);
                if (response.refreshToken) {
                    localStorage.setItem('refresh_token', response.refreshToken);
                }
            }

            return response;
        } catch (error) {
            throw error;
        }
    }

    // =====================================
    // ENDPOINTS DE USUARIOS
    // =====================================

    // Obtener perfil del usuario actual
    async getCurrentUser() {
        try {
            const response = await this.request('/users/me');
            return response;
        } catch (error) {
            throw error;
        }
    }

    // Actualizar perfil
    async updateProfile(userData) {
        try {
            const response = await this.request('/users/me', {
                method: 'PUT',
                body: userData,
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Cambiar contraseña
    async changePassword(passwords) {
        try {
            const response = await this.request('/users/change-password', {
                method: 'POST',
                body: passwords,
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // =====================================
    // ENDPOINTS DE CITAS
    // =====================================

    // Crear nueva cita
    async createAppointment(appointmentData) {
        try {
            const response = await this.request('/appointments', {
                method: 'POST',
                body: appointmentData,
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Obtener citas del usuario
    async getUserAppointments(filters = {}) {
        try {
            const queryParams = new URLSearchParams(filters).toString();
            const endpoint = `/appointments${queryParams ? `?${queryParams}` : ''}`;

            const response = await this.request(endpoint);
            return response;
        } catch (error) {
            throw error;
        }
    }

    // Obtener cita específica
    async getAppointment(id) {
        try {
            const response = await this.request(`/appointments/${id}`);
            return response;
        } catch (error) {
            throw error;
        }
    }

    // Actualizar cita
    async updateAppointment(id, appointmentData) {
        try {
            const response = await this.request(`/appointments/${id}`, {
                method: 'PUT',
                body: appointmentData,
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Cancelar cita
    async cancelAppointment(id, reason) {
        try {
            const response = await this.request(`/appointments/${id}/cancel`, {
                method: 'POST',
                body: { reason },
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Confirmar cita
    async confirmAppointment(id, notes = '') {
        try {
            const response = await this.request(`/appointments/${id}/confirm`, {
                method: 'POST',
                body: { notes },
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Reprogramar cita
    async rescheduleAppointment(id, newDateTime, barberId = null) {
        try {
            const response = await this.request(`/appointments/${id}/reschedule`, {
                method: 'POST',
                body: { dateTime: newDateTime, barberId },
            });

            return response;
        } catch (error) {
            throw error;
        }
    }

    // =====================================
    // ENDPOINTS DE SERVICIOS
    // =====================================

    // Obtener todos los servicios
    async getServices(filters = {}) {
        try {
            const queryParams = new URLSearchParams(filters).toString();
            const endpoint = `/services${queryParams ? `?${queryParams}` : ''}`;

            const response = await this.request(endpoint);
            return response;
        } catch (error) {
            throw error;
        }
    }

    // Obtener servicio específico
    async getService(id) {
        try {
            const response = await this.request(`/services/${id}`);
            return response;
        } catch (error) {
            throw error;
        }
    }

    // =====================================
    // ENDPOINTS DE BARBEROS
    // =====================================

    // Obtener disponibilidad de barberos
    async getBarberAvailability(date, serviceId = null, barberId = null) {
        try {
            const params = new URLSearchParams({ date });
            if (serviceId) params.append('serviceId', serviceId);
            if (barberId) params.append('barberId', barberId);

            const response = await this.request(`/availability?${params.toString()}`);
            return response;
        } catch (error) {
            throw error;
        }
    }

    // =====================================
    // GESTIÓN DE ERRORES Y RESPUESTAS
    // =====================================

    // Manejar errores de respuesta
    handleError(error) {
        console.error('API Error:', error);

        // Si es error de autenticación, limpiar token
        if (error.message.includes('401') || error.message.includes('Unauthorized')) {
            this.clearAuth();
            window.location.href = 'login.html';
            return;
        }

        // Mostrar notificación de error
        if (typeof showNotification === 'function') {
            showNotification(error.message || 'Error en la conexión con el servidor', 'error');
        }

        throw error;
    }

    // Método para verificar si el usuario está autenticado
    isAuthenticated() {
        return !!this.token;
    }

    // Método para obtener información del usuario actual
    getCurrentUserInfo() {
        const userSession = localStorage.getItem('user_session');
        return userSession ? JSON.parse(userSession) : null;
    }
}

// Crear instancia global de API
const api = new ApiClient();

// =====================================
// FUNCIONES DE CONVENIENCIA GLOBALES
// =====================================

// Función para mostrar notificaciones (si no existe)
if (typeof showNotification === 'undefined') {
    function showNotification(message, type = 'info', duration = 5000) {
        console.log(`[${type.toUpperCase()}] ${message}`);

        // Crear elemento de notificación simple
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6'};
            color: white;
            padding: 1rem;
            border-radius: 8px;
            z-index: 10000;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, duration);
    }
}

// Función para formatear fechas
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Función para formatear precios
function formatPrice(price) {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'COP'
    }).format(price);
}

// Función para validar email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// =====================================
// INTERCEPTORES AUTOMÁTICOS
// =====================================

// Interceptor para manejo automático de errores
const originalRequest = api.request.bind(api);
api.request = async function(endpoint, options = {}) {
    try {
        return await originalRequest(endpoint, options);
    } catch (error) {
        api.handleError(error);
        throw error;
    }
};

// =====================================
// CONFIGURACIÓN DE ENTORNO
// =====================================

// Configuración para diferentes entornos
const ENV_CONFIG = {
    development: {
        API_URL: 'http://localhost:3001/api/v1',
        DEBUG: true
    },
    production: {
        API_URL: 'https://tu-dominio.com/api/v1',
        DEBUG: false
    }
};

// Detectar entorno actual
const currentEnv = window.location.hostname === 'localhost' ? 'development' : 'production';
const config = ENV_CONFIG[currentEnv];

// Aplicar configuración
api.baseURL = config.API_URL;

// Debug mode
if (config.DEBUG) {
    console.log('🔧 API Client initialized in DEBUG mode');
    console.log('📍 API Base URL:', api.baseURL);
}

// Exportar para uso global
window.api = api;
window.ApiClient = ApiClient;