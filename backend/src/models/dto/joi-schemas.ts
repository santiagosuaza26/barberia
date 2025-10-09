/**
 * Joi Validation Schemas
 * Centralized Joi schemas for all DTOs
 */

import Joi from 'joi';
import { UserRole, UserStatus } from '@/models/enums/user-role.enum';
import { AppointmentStatus } from '@/models/enums/appointment-status.enum';
import { ServiceCategory } from '@/models/enums/service-category.enum';

/**
 * Authentication Schemas
 */
export const authSchemas = {
  login: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Por favor, ingresa un correo electrónico válido',
      'any.required': 'El correo electrónico es requerido',
    }),
    password: Joi.string().min(8).required().messages({
      'string.min': 'La contraseña debe tener al menos 8 caracteres',
      'any.required': 'La contraseña es requerida',
    }),
    rememberMe: Joi.boolean().optional(),
  }),

  register: Joi.object({
    firstName: Joi.string().min(2).max(50).required().messages({
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede tener más de 50 caracteres',
      'any.required': 'El nombre es requerido',
    }),
    lastName: Joi.string().min(2).max(50).required().messages({
      'string.min': 'Los apellidos deben tener al menos 2 caracteres',
      'string.max': 'Los apellidos no pueden tener más de 50 caracteres',
      'any.required': 'Los apellidos son requeridos',
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Por favor, ingresa un correo electrónico válido',
      'any.required': 'El correo electrónico es requerido',
    }),
    phone: Joi.string().pattern(/^[0-9+\-\s()]{7,15}$/).optional().messages({
      'string.pattern.base': 'El teléfono debe tener un formato válido',
    }),
    document: Joi.string().min(5).max(20).optional().messages({
      'string.min': 'El documento debe tener al menos 5 caracteres',
      'string.max': 'El documento no puede tener más de 20 caracteres',
    }),
    password: Joi.string()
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
    confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
      'any.only': 'Las contraseñas no coinciden',
      'any.required': 'La confirmación de contraseña es requerida',
    }),
    acceptTerms: Joi.boolean().valid(true).required().messages({
      'any.only': 'Debes aceptar los términos y condiciones',
      'any.required': 'Debes aceptar los términos y condiciones',
    }),
    role: Joi.string().valid(...Object.values(UserRole)).optional(),
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Por favor, ingresa un correo electrónico válido',
      'any.required': 'El correo electrónico es requerido',
    }),
  }),

  resetPassword: Joi.object({
    token: Joi.string().required().messages({
      'any.required': 'El token es requerido',
    }),
    password: Joi.string()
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
    confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
      'any.only': 'Las contraseñas no coinciden',
      'any.required': 'La confirmación de contraseña es requerida',
    }),
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required().messages({
      'any.required': 'La contraseña actual es requerida',
    }),
    newPassword: Joi.string()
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
    confirmNewPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
      'any.only': 'Las nuevas contraseñas no coinciden',
      'any.required': 'La confirmación de la nueva contraseña es requerida',
    }),
  }),

  refreshToken: Joi.object({
    refreshToken: Joi.string().required().messages({
      'any.required': 'El refresh token es requerido',
    }),
  }),
};

/**
 * User Schemas
 */
export const userSchemas = {
  create: Joi.object({
    firstName: Joi.string().min(2).max(50).required().messages({
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede tener más de 50 caracteres',
      'any.required': 'El nombre es requerido',
    }),
    lastName: Joi.string().min(2).max(50).required().messages({
      'string.min': 'Los apellidos deben tener al menos 2 caracteres',
      'string.max': 'Los apellidos no pueden tener más de 50 caracteres',
      'any.required': 'Los apellidos son requeridos',
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Por favor, ingresa un correo electrónico válido',
      'any.required': 'El correo electrónico es requerido',
    }),
    phone: Joi.string().pattern(/^[0-9+\-\s()]{7,15}$/).optional().messages({
      'string.pattern.base': 'El teléfono debe tener un formato válido',
    }),
    document: Joi.string().min(5).max(20).optional().messages({
      'string.min': 'El documento debe tener al menos 5 caracteres',
      'string.max': 'El documento no puede tener más de 20 caracteres',
    }),
    role: Joi.string().valid(...Object.values(UserRole)).required().messages({
      'any.only': 'El rol debe ser válido',
      'any.required': 'El rol es requerido',
    }),
    avatarUrl: Joi.string().uri().optional().messages({
      'string.uri': 'La URL del avatar debe ser válida',
    }),
  }),

  update: Joi.object({
    firstName: Joi.string().min(2).max(50).optional().messages({
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede tener más de 50 caracteres',
    }),
    lastName: Joi.string().min(2).max(50).optional().messages({
      'string.min': 'Los apellidos deben tener al menos 2 caracteres',
      'string.max': 'Los apellidos no pueden tener más de 50 caracteres',
    }),
    email: Joi.string().email().optional().messages({
      'string.email': 'Por favor, ingresa un correo electrónico válido',
    }),
    phone: Joi.string().pattern(/^[0-9+\-\s()]{7,15}$/).optional().messages({
      'string.pattern.base': 'El teléfono debe tener un formato válido',
    }),
    document: Joi.string().min(5).max(20).optional().messages({
      'string.min': 'El documento debe tener al menos 5 caracteres',
      'string.max': 'El documento no puede tener más de 20 caracteres',
    }),
    status: Joi.string().valid(...Object.values(UserStatus)).optional().messages({
      'any.only': 'El estado debe ser válido',
    }),
    avatarUrl: Joi.string().uri().optional().messages({
      'string.uri': 'La URL del avatar debe ser válida',
    }),
  }),

  query: Joi.object({
    page: Joi.number().integer().min(1).default(1).optional(),
    limit: Joi.number().integer().min(1).max(100).default(10).optional(),
    role: Joi.string().valid(...Object.values(UserRole)).optional(),
    status: Joi.string().valid(...Object.values(UserStatus)).optional(),
    search: Joi.string().min(1).max(100).optional(),
    includeInactive: Joi.boolean().default(false).optional(),
  }),

  params: Joi.object({
    id: Joi.string().uuid().required().messages({
      'string.uuid': 'El ID debe ser un UUID válido',
      'any.required': 'El ID es requerido',
    }),
  }),

  changeRole: Joi.object({
    role: Joi.string().valid(...Object.values(UserRole)).required().messages({
      'any.only': 'El rol debe ser válido',
      'any.required': 'El rol es requerido',
    }),
  }),

  changeStatus: Joi.object({
    status: Joi.string().valid(...Object.values(UserStatus)).required().messages({
      'any.only': 'El estado debe ser válido',
      'any.required': 'El estado es requerido',
    }),
  }),
};

/**
 * Service Schemas
 */
export const serviceSchemas = {
  create: Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede tener más de 100 caracteres',
      'any.required': 'El nombre es requerido',
    }),
    description: Joi.string().max(500).optional().messages({
      'string.max': 'La descripción no puede tener más de 500 caracteres',
    }),
    duration: Joi.number().integer().min(15).max(480).required().messages({
      'number.min': 'La duración debe ser de al menos 15 minutos',
      'number.max': 'La duración no puede ser más de 480 minutos',
      'number.base': 'La duración debe ser un número',
      'any.required': 'La duración es requerida',
    }),
    price: Joi.number().min(0).precision(2).required().messages({
      'number.min': 'El precio no puede ser negativo',
      'number.base': 'El precio debe ser un número',
      'any.required': 'El precio es requerido',
    }),
    category: Joi.string().valid(...Object.values(ServiceCategory)).required().messages({
      'any.only': 'La categoría debe ser válida',
      'any.required': 'La categoría es requerida',
    }),
    isActive: Joi.boolean().default(true).optional(),
    imageUrl: Joi.string().uri().optional().messages({
      'string.uri': 'La URL de la imagen debe ser válida',
    }),
    features: Joi.array().items(Joi.string().max(100)).max(10).optional().messages({
      'array.max': 'No puedes tener más de 10 características',
      'string.max': 'Cada característica no puede tener más de 100 caracteres',
    }),
  }),

  update: Joi.object({
    name: Joi.string().min(2).max(100).optional().messages({
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede tener más de 100 caracteres',
    }),
    description: Joi.string().max(500).optional().messages({
      'string.max': 'La descripción no puede tener más de 500 caracteres',
    }),
    duration: Joi.number().integer().min(15).max(480).optional().messages({
      'number.min': 'La duración debe ser de al menos 15 minutos',
      'number.max': 'La duración no puede ser más de 480 minutos',
      'number.base': 'La duración debe ser un número',
    }),
    price: Joi.number().min(0).precision(2).optional().messages({
      'number.min': 'El precio no puede ser negativo',
      'number.base': 'El precio debe ser un número',
    }),
    category: Joi.string().valid(...Object.values(ServiceCategory)).optional().messages({
      'any.only': 'La categoría debe ser válida',
    }),
    isActive: Joi.boolean().optional(),
    imageUrl: Joi.string().uri().optional().messages({
      'string.uri': 'La URL de la imagen debe ser válida',
    }),
    features: Joi.array().items(Joi.string().max(100)).max(10).optional().messages({
      'array.max': 'No puedes tener más de 10 características',
      'string.max': 'Cada característica no puede tener más de 100 caracteres',
    }),
  }),

  query: Joi.object({
    page: Joi.number().integer().min(1).default(1).optional(),
    limit: Joi.number().integer().min(1).max(100).default(10).optional(),
    category: Joi.string().valid(...Object.values(ServiceCategory)).optional(),
    isActive: Joi.boolean().optional(),
    search: Joi.string().min(1).max(100).optional(),
  }),

  params: Joi.object({
    id: Joi.string().uuid().required().messages({
      'string.uuid': 'El ID debe ser un UUID válido',
      'any.required': 'El ID es requerido',
    }),
  }),
};

/**
 * Appointment Schemas
 */
export const appointmentSchemas = {
  create: Joi.object({
    clientId: Joi.string().uuid().required().messages({
      'string.uuid': 'El ID del cliente debe ser un UUID válido',
      'any.required': 'El ID del cliente es requerido',
    }),
    barberId: Joi.string().uuid().optional().messages({
      'string.uuid': 'El ID del barbero debe ser un UUID válido',
    }),
    serviceId: Joi.string().uuid().required().messages({
      'string.uuid': 'El ID del servicio debe ser un UUID válido',
      'any.required': 'El ID del servicio es requerido',
    }),
    dateTime: Joi.date().iso().min('now').required().messages({
      'date.format': 'La fecha debe tener formato ISO 8601',
      'date.min': 'La fecha debe ser futura',
      'any.required': 'La fecha y hora son requeridas',
    }),
    notes: Joi.string().max(500).optional().messages({
      'string.max': 'Las notas no pueden tener más de 500 caracteres',
    }),
  }),

  update: Joi.object({
    barberId: Joi.string().uuid().optional().messages({
      'string.uuid': 'El ID del barbero debe ser un UUID válido',
    }),
    serviceId: Joi.string().uuid().optional().messages({
      'string.uuid': 'El ID del servicio debe ser un UUID válido',
    }),
    dateTime: Joi.date().iso().min('now').optional().messages({
      'date.format': 'La fecha debe tener formato ISO 8601',
      'date.min': 'La fecha debe ser futura',
    }),
    status: Joi.string().valid(...Object.values(AppointmentStatus)).optional().messages({
      'any.only': 'El estado debe ser válido',
    }),
    notes: Joi.string().max(500).optional().messages({
      'string.max': 'Las notas no pueden tener más de 500 caracteres',
    }),
    internalNotes: Joi.string().max(500).optional().messages({
      'string.max': 'Las notas internas no pueden tener más de 500 caracteres',
    }),
  }),

  query: Joi.object({
    page: Joi.number().integer().min(1).default(1).optional(),
    limit: Joi.number().integer().min(1).max(100).default(10).optional(),
    status: Joi.string().valid(...Object.values(AppointmentStatus)).optional(),
    dateFrom: Joi.date().iso().optional(),
    dateTo: Joi.date().iso().min(Joi.ref('dateFrom')).optional().messages({
      'date.min': 'La fecha final debe ser posterior a la fecha inicial',
    }),
    barberId: Joi.string().uuid().optional().messages({
      'string.uuid': 'El ID del barbero debe ser un UUID válido',
    }),
    clientId: Joi.string().uuid().optional().messages({
      'string.uuid': 'El ID del cliente debe ser un UUID válido',
    }),
    search: Joi.string().min(1).max(100).optional(),
  }),

  params: Joi.object({
    id: Joi.string().uuid().required().messages({
      'string.uuid': 'El ID debe ser un UUID válido',
      'any.required': 'El ID es requerido',
    }),
  }),

  cancel: Joi.object({
    reason: Joi.string().min(5).max(200).required().messages({
      'string.min': 'La razón debe tener al menos 5 caracteres',
      'string.max': 'La razón no puede tener más de 200 caracteres',
      'any.required': 'La razón es requerida',
    }),
  }),

  reschedule: Joi.object({
    newDateTime: Joi.date().iso().min('now').required().messages({
      'date.format': 'La fecha debe tener formato ISO 8601',
      'date.min': 'La fecha debe ser futura',
      'any.required': 'La nueva fecha y hora son requeridas',
    }),
    newBarberId: Joi.string().uuid().optional().messages({
      'string.uuid': 'El ID del barbero debe ser un UUID válido',
    }),
    reason: Joi.string().max(200).optional().messages({
      'string.max': 'La razón no puede tener más de 200 caracteres',
    }),
  }),
};

/**
 * Common Schemas
 */
export const commonSchemas = {
  uuid: Joi.string().uuid().required().messages({
    'string.uuid': 'El ID debe ser un UUID válido',
    'any.required': 'El ID es requerido',
  }),

  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1).messages({
      'number.min': 'La página debe ser mayor a 0',
      'number.base': 'La página debe ser un número',
    }),
    limit: Joi.number().integer().min(1).max(100).default(10).messages({
      'number.min': 'El límite debe ser mayor a 0',
      'number.max': 'El límite no puede ser mayor a 100',
      'number.base': 'El límite debe ser un número',
    }),
  }),

  dateRange: Joi.object({
    dateFrom: Joi.date().iso().messages({
      'date.format': 'La fecha debe tener formato ISO 8601',
    }),
    dateTo: Joi.date().iso().min(Joi.ref('dateFrom')).messages({
      'date.format': 'La fecha debe tener formato ISO 8601',
      'date.min': 'La fecha final debe ser posterior a la fecha inicial',
    }),
  }),
};