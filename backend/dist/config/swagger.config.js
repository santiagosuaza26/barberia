"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerConfig = void 0;
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'BarberConnect API',
            version: '1.0.0',
            description: `
        # BarberConnect API

        **BarberConnect** es un sistema completo de gestión para barberías profesionales que permite:

        ## Características principales

        - **👥 Gestión de usuarios**: Administración completa de clientes, barberos y administradores
        - **💼 Gestión de servicios**: Crear, actualizar y gestionar servicios de barbería
        - **📅 Sistema de citas**: Reservar, confirmar y gestionar citas de clientes
        - **📦 Control de inventario**: Gestión de productos y suministros
        - **💰 Procesamiento de pagos**: Integración con diferentes métodos de pago
        - **📊 Reportes y análisis**: Métricas y reportes del negocio
        - **⚙️ Configuración del sistema**: Personalización y ajustes del sistema

        ## Autenticación

        La API utiliza autenticación JWT (JSON Web Tokens). Para acceder a los endpoints protegidos,
        incluya el token en el header \`Authorization\` como \`Bearer {token}\`.

        ## Códigos de respuesta

        - \`200\`: Operación exitosa
        - \`201\`: Recurso creado exitosamente
        - \`400\`: Datos de entrada inválidos
        - \`401\`: No autorizado (token inválido o expirado)
        - \`403\`: Prohibido (sin permisos suficientes)
        - \`404\`: Recurso no encontrado
        - \`429\`: Demasiadas solicitudes (rate limiting)
        - \`500\`: Error interno del servidor

        ## Contacto

        Para soporte técnico o consultas, contacte al equipo de desarrollo.
      `,
            contact: {
                name: 'BarberConnect Team',
                email: 'support@barberconnect.com',
                url: 'https://barberconnect.com',
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT',
            },
            termsOfService: 'https://barberconnect.com/terms',
        },
        servers: [
            {
                url: process.env.APP_URL || 'http://localhost:3001',
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'JWT Authorization header using the Bearer scheme. Enter your token in the text input below.',
                },
            },
            schemas: {
                ApiResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            description: 'Indicates if the request was successful'
                        },
                        data: {
                            type: 'object',
                            nullable: true,
                            description: 'The response data payload'
                        },
                        message: {
                            type: 'string',
                            nullable: true,
                            description: 'Human-readable message about the result'
                        },
                        error: {
                            type: 'string',
                            nullable: true,
                            description: 'Error message if the request failed'
                        },
                        timestamp: {
                            type: 'string',
                            format: 'date-time',
                            description: 'ISO 8601 timestamp of when the response was generated'
                        },
                    },
                },
                PaginatedResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            description: 'Indicates if the request was successful'
                        },
                        data: {
                            type: 'array',
                            items: { type: 'object' },
                            description: 'Array of items for the current page'
                        },
                        message: {
                            type: 'string',
                            nullable: true,
                            description: 'Human-readable message about the result'
                        },
                        error: {
                            type: 'string',
                            nullable: true,
                            description: 'Error message if the request failed'
                        },
                        timestamp: {
                            type: 'string',
                            format: 'date-time',
                            description: 'ISO 8601 timestamp of when the response was generated'
                        },
                        pagination: {
                            type: 'object',
                            properties: {
                                page: {
                                    type: 'number',
                                    description: 'Current page number (1-based)'
                                },
                                limit: {
                                    type: 'number',
                                    description: 'Number of items per page'
                                },
                                total: {
                                    type: 'number',
                                    description: 'Total number of items across all pages'
                                },
                                totalPages: {
                                    type: 'number',
                                    description: 'Total number of pages'
                                },
                                hasNext: {
                                    type: 'boolean',
                                    description: 'Whether there is a next page'
                                },
                                hasPrev: {
                                    type: 'boolean',
                                    description: 'Whether there is a previous page'
                                },
                            },
                        },
                    },
                },
                User: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        firstName: { type: 'string' },
                        lastName: { type: 'string' },
                        email: { type: 'string', format: 'email' },
                        phone: { type: 'string', nullable: true },
                        document: { type: 'string', nullable: true },
                        role: {
                            type: 'string',
                            enum: ['client', 'barber', 'admin', 'super_admin']
                        },
                        status: {
                            type: 'string',
                            enum: ['active', 'inactive', 'suspended']
                        },
                        emailVerified: { type: 'boolean' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                Service: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        name: { type: 'string' },
                        description: { type: 'string', nullable: true },
                        duration: { type: 'number', description: 'Duration in minutes' },
                        price: { type: 'number', description: 'Price in local currency' },
                        category: {
                            type: 'string',
                            enum: ['corte', 'barba', 'facial', 'combo']
                        },
                        isActive: { type: 'boolean' },
                        imageUrl: { type: 'string', nullable: true },
                        features: {
                            type: 'array',
                            items: { type: 'string' },
                            nullable: true
                        },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                Appointment: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        clientId: { type: 'string', format: 'uuid' },
                        barberId: { type: 'string', format: 'uuid' },
                        serviceId: { type: 'string', format: 'uuid' },
                        scheduledDate: { type: 'string', format: 'date-time' },
                        status: {
                            type: 'string',
                            enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled']
                        },
                        notes: { type: 'string', nullable: true },
                        totalPrice: { type: 'number' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                Error: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        data: { type: 'object', nullable: true },
                        message: { type: 'string' },
                        error: {
                            type: 'string',
                            description: 'Detailed error code or message'
                        },
                        timestamp: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: [
        './src/routes/*.ts',
        './src/models/dto/*.ts',
        './src/controllers/*.ts',
    ],
};
const specs = (0, swagger_jsdoc_1.default)(options);
exports.swaggerConfig = {
    ui: swagger_ui_express_1.default.serve,
    specs: swagger_ui_express_1.default.setup(specs, {
        explorer: true,
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'BarberConnect API Documentation',
        customfavIcon: '/favicon.ico',
        swaggerOptions: {
            persistAuthorization: true,
            displayRequestDuration: true,
            docExpansion: 'list',
            filter: true,
            showExtensions: true,
            showCommonExtensions: true,
            tryItOutEnabled: true,
            requestInterceptor: (request) => {
                request.headers['Content-Type'] = 'application/json';
                return request;
            },
            responseInterceptor: (response) => {
                if (process.env.NODE_ENV === 'development') {
                    console.log('API Response:', response);
                }
                return response;
            },
        },
    }),
};
//# sourceMappingURL=swagger.config.js.map