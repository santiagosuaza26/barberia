"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.commonSchemas = exports.appointmentSchemas = exports.serviceSchemas = exports.userSchemas = exports.authSchemas = void 0;
const joi_1 = __importDefault(require("joi"));
const user_role_enum_1 = require("@/models/enums/user-role.enum");
const appointment_status_enum_1 = require("@/models/enums/appointment-status.enum");
const service_category_enum_1 = require("@/models/enums/service-category.enum");
exports.authSchemas = {
    login: joi_1.default.object({
        email: joi_1.default.string().email().required().messages({
            'string.email': 'Por favor, ingresa un correo electrónico válido',
            'any.required': 'El correo electrónico es requerido',
        }),
        password: joi_1.default.string().min(8).required().messages({
            'string.min': 'La contraseña debe tener al menos 8 caracteres',
            'any.required': 'La contraseña es requerida',
        }),
        rememberMe: joi_1.default.boolean().optional(),
    }),
    register: joi_1.default.object({
        firstName: joi_1.default.string().min(2).max(50).required().messages({
            'string.min': 'El nombre debe tener al menos 2 caracteres',
            'string.max': 'El nombre no puede tener más de 50 caracteres',
            'any.required': 'El nombre es requerido',
        }),
        lastName: joi_1.default.string().min(2).max(50).required().messages({
            'string.min': 'Los apellidos deben tener al menos 2 caracteres',
            'string.max': 'Los apellidos no pueden tener más de 50 caracteres',
            'any.required': 'Los apellidos son requeridos',
        }),
        email: joi_1.default.string().email().required().messages({
            'string.email': 'Por favor, ingresa un correo electrónico válido',
            'any.required': 'El correo electrónico es requerido',
        }),
        phone: joi_1.default.string().pattern(/^[0-9+\-\s()]{7,15}$/).optional().messages({
            'string.pattern.base': 'El teléfono debe tener un formato válido',
        }),
        document: joi_1.default.string().min(5).max(20).optional().messages({
            'string.min': 'El documento debe tener al menos 5 caracteres',
            'string.max': 'El documento no puede tener más de 20 caracteres',
        }),
        password: joi_1.default.string()
            .min(8)
            .max(128)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
            .required()
            .messages({
            'string.min': 'La contraseña debe tener al menos 8 caracteres',
            'string.max': 'La contraseña no puede tener más de 128 caracteres',
            'string.pattern.base': 'La contraseña debe contener al menos una letra minúscula, una mayúscula y un número',
            'any.required': 'La contraseña es requerida',
        }),
        confirmPassword: joi_1.default.string().valid(joi_1.default.ref('password')).required().messages({
            'any.only': 'Las contraseñas no coinciden',
            'any.required': 'La confirmación de contraseña es requerida',
        }),
        acceptTerms: joi_1.default.boolean().valid(true).required().messages({
            'any.only': 'Debes aceptar los términos y condiciones',
            'any.required': 'Debes aceptar los términos y condiciones',
        }),
        role: joi_1.default.string().valid(...Object.values(user_role_enum_1.UserRole)).optional(),
    }),
    forgotPassword: joi_1.default.object({
        email: joi_1.default.string().email().required().messages({
            'string.email': 'Por favor, ingresa un correo electrónico válido',
            'any.required': 'El correo electrónico es requerido',
        }),
    }),
    resetPassword: joi_1.default.object({
        token: joi_1.default.string().required().messages({
            'any.required': 'El token es requerido',
        }),
        password: joi_1.default.string()
            .min(8)
            .max(128)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
            .required()
            .messages({
            'string.min': 'La contraseña debe tener al menos 8 caracteres',
            'string.max': 'La contraseña no puede tener más de 128 caracteres',
            'string.pattern.base': 'La contraseña debe contener al menos una letra minúscula, una mayúscula y un número',
            'any.required': 'La contraseña es requerida',
        }),
        confirmPassword: joi_1.default.string().valid(joi_1.default.ref('password')).required().messages({
            'any.only': 'Las contraseñas no coinciden',
            'any.required': 'La confirmación de contraseña es requerida',
        }),
    }),
    changePassword: joi_1.default.object({
        currentPassword: joi_1.default.string().required().messages({
            'any.required': 'La contraseña actual es requerida',
        }),
        newPassword: joi_1.default.string()
            .min(8)
            .max(128)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
            .required()
            .messages({
            'string.min': 'La nueva contraseña debe tener al menos 8 caracteres',
            'string.max': 'La nueva contraseña no puede tener más de 128 caracteres',
            'string.pattern.base': 'La nueva contraseña debe contener al menos una letra minúscula, una mayúscula y un número',
            'any.required': 'La nueva contraseña es requerida',
        }),
        confirmNewPassword: joi_1.default.string().valid(joi_1.default.ref('newPassword')).required().messages({
            'any.only': 'Las nuevas contraseñas no coinciden',
            'any.required': 'La confirmación de la nueva contraseña es requerida',
        }),
    }),
    refreshToken: joi_1.default.object({
        refreshToken: joi_1.default.string().required().messages({
            'any.required': 'El refresh token es requerido',
        }),
    }),
};
exports.userSchemas = {
    create: joi_1.default.object({
        firstName: joi_1.default.string().min(2).max(50).required().messages({
            'string.min': 'El nombre debe tener al menos 2 caracteres',
            'string.max': 'El nombre no puede tener más de 50 caracteres',
            'any.required': 'El nombre es requerido',
        }),
        lastName: joi_1.default.string().min(2).max(50).required().messages({
            'string.min': 'Los apellidos deben tener al menos 2 caracteres',
            'string.max': 'Los apellidos no pueden tener más de 50 caracteres',
            'any.required': 'Los apellidos son requeridos',
        }),
        email: joi_1.default.string().email().required().messages({
            'string.email': 'Por favor, ingresa un correo electrónico válido',
            'any.required': 'El correo electrónico es requerido',
        }),
        phone: joi_1.default.string().pattern(/^[0-9+\-\s()]{7,15}$/).optional().messages({
            'string.pattern.base': 'El teléfono debe tener un formato válido',
        }),
        document: joi_1.default.string().min(5).max(20).optional().messages({
            'string.min': 'El documento debe tener al menos 5 caracteres',
            'string.max': 'El documento no puede tener más de 20 caracteres',
        }),
        role: joi_1.default.string().valid(...Object.values(user_role_enum_1.UserRole)).required().messages({
            'any.only': 'El rol debe ser válido',
            'any.required': 'El rol es requerido',
        }),
        avatarUrl: joi_1.default.string().uri().optional().messages({
            'string.uri': 'La URL del avatar debe ser válida',
        }),
    }),
    update: joi_1.default.object({
        firstName: joi_1.default.string().min(2).max(50).optional().messages({
            'string.min': 'El nombre debe tener al menos 2 caracteres',
            'string.max': 'El nombre no puede tener más de 50 caracteres',
        }),
        lastName: joi_1.default.string().min(2).max(50).optional().messages({
            'string.min': 'Los apellidos deben tener al menos 2 caracteres',
            'string.max': 'Los apellidos no pueden tener más de 50 caracteres',
        }),
        email: joi_1.default.string().email().optional().messages({
            'string.email': 'Por favor, ingresa un correo electrónico válido',
        }),
        phone: joi_1.default.string().pattern(/^[0-9+\-\s()]{7,15}$/).optional().messages({
            'string.pattern.base': 'El teléfono debe tener un formato válido',
        }),
        document: joi_1.default.string().min(5).max(20).optional().messages({
            'string.min': 'El documento debe tener al menos 5 caracteres',
            'string.max': 'El documento no puede tener más de 20 caracteres',
        }),
        status: joi_1.default.string().valid(...Object.values(user_role_enum_1.UserStatus)).optional().messages({
            'any.only': 'El estado debe ser válido',
        }),
        avatarUrl: joi_1.default.string().uri().optional().messages({
            'string.uri': 'La URL del avatar debe ser válida',
        }),
    }),
    query: joi_1.default.object({
        page: joi_1.default.number().integer().min(1).default(1).optional(),
        limit: joi_1.default.number().integer().min(1).max(100).default(10).optional(),
        role: joi_1.default.string().valid(...Object.values(user_role_enum_1.UserRole)).optional(),
        status: joi_1.default.string().valid(...Object.values(user_role_enum_1.UserStatus)).optional(),
        search: joi_1.default.string().min(1).max(100).optional(),
        includeInactive: joi_1.default.boolean().default(false).optional(),
    }),
    params: joi_1.default.object({
        id: joi_1.default.string().uuid().required().messages({
            'string.uuid': 'El ID debe ser un UUID válido',
            'any.required': 'El ID es requerido',
        }),
    }),
    changeRole: joi_1.default.object({
        role: joi_1.default.string().valid(...Object.values(user_role_enum_1.UserRole)).required().messages({
            'any.only': 'El rol debe ser válido',
            'any.required': 'El rol es requerido',
        }),
    }),
    changeStatus: joi_1.default.object({
        status: joi_1.default.string().valid(...Object.values(user_role_enum_1.UserStatus)).required().messages({
            'any.only': 'El estado debe ser válido',
            'any.required': 'El estado es requerido',
        }),
    }),
};
exports.serviceSchemas = {
    create: joi_1.default.object({
        name: joi_1.default.string().min(2).max(100).required().messages({
            'string.min': 'El nombre debe tener al menos 2 caracteres',
            'string.max': 'El nombre no puede tener más de 100 caracteres',
            'any.required': 'El nombre es requerido',
        }),
        description: joi_1.default.string().max(500).optional().messages({
            'string.max': 'La descripción no puede tener más de 500 caracteres',
        }),
        duration: joi_1.default.number().integer().min(15).max(480).required().messages({
            'number.min': 'La duración debe ser de al menos 15 minutos',
            'number.max': 'La duración no puede ser más de 480 minutos',
            'number.base': 'La duración debe ser un número',
            'any.required': 'La duración es requerida',
        }),
        price: joi_1.default.number().min(0).precision(2).required().messages({
            'number.min': 'El precio no puede ser negativo',
            'number.base': 'El precio debe ser un número',
            'any.required': 'El precio es requerido',
        }),
        category: joi_1.default.string().valid(...Object.values(service_category_enum_1.ServiceCategory)).required().messages({
            'any.only': 'La categoría debe ser válida',
            'any.required': 'La categoría es requerida',
        }),
        isActive: joi_1.default.boolean().default(true).optional(),
        imageUrl: joi_1.default.string().uri().optional().messages({
            'string.uri': 'La URL de la imagen debe ser válida',
        }),
        features: joi_1.default.array().items(joi_1.default.string().max(100)).max(10).optional().messages({
            'array.max': 'No puedes tener más de 10 características',
            'string.max': 'Cada característica no puede tener más de 100 caracteres',
        }),
    }),
    update: joi_1.default.object({
        name: joi_1.default.string().min(2).max(100).optional().messages({
            'string.min': 'El nombre debe tener al menos 2 caracteres',
            'string.max': 'El nombre no puede tener más de 100 caracteres',
        }),
        description: joi_1.default.string().max(500).optional().messages({
            'string.max': 'La descripción no puede tener más de 500 caracteres',
        }),
        duration: joi_1.default.number().integer().min(15).max(480).optional().messages({
            'number.min': 'La duración debe ser de al menos 15 minutos',
            'number.max': 'La duración no puede ser más de 480 minutos',
            'number.base': 'La duración debe ser un número',
        }),
        price: joi_1.default.number().min(0).precision(2).optional().messages({
            'number.min': 'El precio no puede ser negativo',
            'number.base': 'El precio debe ser un número',
        }),
        category: joi_1.default.string().valid(...Object.values(service_category_enum_1.ServiceCategory)).optional().messages({
            'any.only': 'La categoría debe ser válida',
        }),
        isActive: joi_1.default.boolean().optional(),
        imageUrl: joi_1.default.string().uri().optional().messages({
            'string.uri': 'La URL de la imagen debe ser válida',
        }),
        features: joi_1.default.array().items(joi_1.default.string().max(100)).max(10).optional().messages({
            'array.max': 'No puedes tener más de 10 características',
            'string.max': 'Cada característica no puede tener más de 100 caracteres',
        }),
    }),
    query: joi_1.default.object({
        page: joi_1.default.number().integer().min(1).default(1).optional(),
        limit: joi_1.default.number().integer().min(1).max(100).default(10).optional(),
        category: joi_1.default.string().valid(...Object.values(service_category_enum_1.ServiceCategory)).optional(),
        isActive: joi_1.default.boolean().optional(),
        search: joi_1.default.string().min(1).max(100).optional(),
    }),
    params: joi_1.default.object({
        id: joi_1.default.string().uuid().required().messages({
            'string.uuid': 'El ID debe ser un UUID válido',
            'any.required': 'El ID es requerido',
        }),
    }),
};
exports.appointmentSchemas = {
    create: joi_1.default.object({
        clientId: joi_1.default.string().uuid().required().messages({
            'string.uuid': 'El ID del cliente debe ser un UUID válido',
            'any.required': 'El ID del cliente es requerido',
        }),
        barberId: joi_1.default.string().uuid().optional().messages({
            'string.uuid': 'El ID del barbero debe ser un UUID válido',
        }),
        serviceId: joi_1.default.string().uuid().required().messages({
            'string.uuid': 'El ID del servicio debe ser un UUID válido',
            'any.required': 'El ID del servicio es requerido',
        }),
        dateTime: joi_1.default.date().iso().min('now').required().messages({
            'date.format': 'La fecha debe tener formato ISO 8601',
            'date.min': 'La fecha debe ser futura',
            'any.required': 'La fecha y hora son requeridas',
        }),
        notes: joi_1.default.string().max(500).optional().messages({
            'string.max': 'Las notas no pueden tener más de 500 caracteres',
        }),
    }),
    update: joi_1.default.object({
        barberId: joi_1.default.string().uuid().optional().messages({
            'string.uuid': 'El ID del barbero debe ser un UUID válido',
        }),
        serviceId: joi_1.default.string().uuid().optional().messages({
            'string.uuid': 'El ID del servicio debe ser un UUID válido',
        }),
        dateTime: joi_1.default.date().iso().min('now').optional().messages({
            'date.format': 'La fecha debe tener formato ISO 8601',
            'date.min': 'La fecha debe ser futura',
        }),
        status: joi_1.default.string().valid(...Object.values(appointment_status_enum_1.AppointmentStatus)).optional().messages({
            'any.only': 'El estado debe ser válido',
        }),
        notes: joi_1.default.string().max(500).optional().messages({
            'string.max': 'Las notas no pueden tener más de 500 caracteres',
        }),
        internalNotes: joi_1.default.string().max(500).optional().messages({
            'string.max': 'Las notas internas no pueden tener más de 500 caracteres',
        }),
    }),
    query: joi_1.default.object({
        page: joi_1.default.number().integer().min(1).default(1).optional(),
        limit: joi_1.default.number().integer().min(1).max(100).default(10).optional(),
        status: joi_1.default.string().valid(...Object.values(appointment_status_enum_1.AppointmentStatus)).optional(),
        dateFrom: joi_1.default.date().iso().optional(),
        dateTo: joi_1.default.date().iso().min(joi_1.default.ref('dateFrom')).optional().messages({
            'date.min': 'La fecha final debe ser posterior a la fecha inicial',
        }),
        barberId: joi_1.default.string().uuid().optional().messages({
            'string.uuid': 'El ID del barbero debe ser un UUID válido',
        }),
        clientId: joi_1.default.string().uuid().optional().messages({
            'string.uuid': 'El ID del cliente debe ser un UUID válido',
        }),
        search: joi_1.default.string().min(1).max(100).optional(),
    }),
    params: joi_1.default.object({
        id: joi_1.default.string().uuid().required().messages({
            'string.uuid': 'El ID debe ser un UUID válido',
            'any.required': 'El ID es requerido',
        }),
    }),
    cancel: joi_1.default.object({
        reason: joi_1.default.string().min(5).max(200).required().messages({
            'string.min': 'La razón debe tener al menos 5 caracteres',
            'string.max': 'La razón no puede tener más de 200 caracteres',
            'any.required': 'La razón es requerida',
        }),
    }),
    reschedule: joi_1.default.object({
        newDateTime: joi_1.default.date().iso().min('now').required().messages({
            'date.format': 'La fecha debe tener formato ISO 8601',
            'date.min': 'La fecha debe ser futura',
            'any.required': 'La nueva fecha y hora son requeridas',
        }),
        newBarberId: joi_1.default.string().uuid().optional().messages({
            'string.uuid': 'El ID del barbero debe ser un UUID válido',
        }),
        reason: joi_1.default.string().max(200).optional().messages({
            'string.max': 'La razón no puede tener más de 200 caracteres',
        }),
    }),
};
exports.commonSchemas = {
    uuid: joi_1.default.string().uuid().required().messages({
        'string.uuid': 'El ID debe ser un UUID válido',
        'any.required': 'El ID es requerido',
    }),
    pagination: joi_1.default.object({
        page: joi_1.default.number().integer().min(1).default(1).messages({
            'number.min': 'La página debe ser mayor a 0',
            'number.base': 'La página debe ser un número',
        }),
        limit: joi_1.default.number().integer().min(1).max(100).default(10).messages({
            'number.min': 'El límite debe ser mayor a 0',
            'number.max': 'El límite no puede ser mayor a 100',
            'number.base': 'El límite debe ser un número',
        }),
    }),
    dateRange: joi_1.default.object({
        dateFrom: joi_1.default.date().iso().messages({
            'date.format': 'La fecha debe tener formato ISO 8601',
        }),
        dateTo: joi_1.default.date().iso().min(joi_1.default.ref('dateFrom')).messages({
            'date.format': 'La fecha debe tener formato ISO 8601',
            'date.min': 'La fecha final debe ser posterior a la fecha inicial',
        }),
    }),
};
//# sourceMappingURL=joi-schemas.js.map