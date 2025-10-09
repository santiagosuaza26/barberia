"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationMiddleware = void 0;
const joi_1 = __importDefault(require("joi"));
const error_middleware_1 = require("@/middleware/error.middleware");
class ValidationMiddleware {
    static validateBody = (schema) => (req, res, next) => {
        try {
            const { error, value } = schema.validate(req.body, {
                abortEarly: false,
                stripUnknown: true,
                convert: true,
            });
            if (error) {
                const errorMessages = error.details.map(detail => detail.message.replace(/"/g, ''));
                throw new error_middleware_1.AppError(`Validation error: ${errorMessages.join(', ')}`, 400, 'VALIDATION_ERROR');
            }
            req.body = value;
            next();
        }
        catch (error) {
            next(error);
        }
    };
    static validateQuery = (schema) => (req, res, next) => {
        try {
            const { error, value } = schema.validate(req.query, {
                abortEarly: false,
                stripUnknown: true,
                convert: true,
            });
            if (error) {
                const errorMessages = error.details.map(detail => detail.message.replace(/"/g, ''));
                throw new error_middleware_1.AppError(`Query validation error: ${errorMessages.join(', ')}`, 400, 'VALIDATION_ERROR');
            }
            req.query = value;
            next();
        }
        catch (error) {
            next(error);
        }
    };
    static validateParams = (schema) => (req, res, next) => {
        try {
            const { error, value } = schema.validate(req.params, {
                abortEarly: false,
                stripUnknown: true,
                convert: true,
            });
            if (error) {
                const errorMessages = error.details.map(detail => detail.message.replace(/"/g, ''));
                throw new error_middleware_1.AppError(`Parameter validation error: ${errorMessages.join(', ')}`, 400, 'VALIDATION_ERROR');
            }
            req.params = value;
            next();
        }
        catch (error) {
            next(error);
        }
    };
    static validateRequest = (schemas) => (req, res, next) => {
        try {
            const errors = [];
            if (schemas.body) {
                const { error } = schemas.body.validate(req.body, { abortEarly: false });
                if (error) {
                    errors.push(...error.details.map(detail => `Body: ${detail.message.replace(/"/g, '')}`));
                }
            }
            if (schemas.query) {
                const { error } = schemas.query.validate(req.query, { abortEarly: false });
                if (error) {
                    errors.push(...error.details.map(detail => `Query: ${detail.message.replace(/"/g, '')}`));
                }
            }
            if (schemas.params) {
                const { error } = schemas.params.validate(req.params, { abortEarly: false });
                if (error) {
                    errors.push(...error.details.map(detail => `Params: ${detail.message.replace(/"/g, '')}`));
                }
            }
            if (errors.length > 0) {
                throw new error_middleware_1.AppError(`Validation error: ${errors.join(', ')}`, 400, 'VALIDATION_ERROR');
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
    static sanitizeInput = (req, res, next) => {
        const sanitizeString = (str) => {
            return str
                .trim()
                .replace(/[<>]/g, '')
                .replace(/javascript:/gi, '')
                .replace(/on\w+=/gi, '');
        };
        const sanitizeObject = (obj) => {
            if (typeof obj === 'string') {
                return sanitizeString(obj);
            }
            if (Array.isArray(obj)) {
                return obj.map(sanitizeObject);
            }
            if (obj && typeof obj === 'object') {
                const sanitized = {};
                for (const [key, value] of Object.entries(obj)) {
                    sanitized[key] = sanitizeObject(value);
                }
                return sanitized;
            }
            return obj;
        };
        if (req.body) {
            req.body = sanitizeObject(req.body);
        }
        if (req.query) {
            req.query = sanitizeObject(req.query);
        }
        next();
    };
    static schemas = {
        uuid: joi_1.default.string().uuid().required(),
        pagination: joi_1.default.object({
            page: joi_1.default.number().integer().min(1).default(1),
            limit: joi_1.default.number().integer().min(1).max(100).default(10),
        }),
        dateRange: joi_1.default.object({
            dateFrom: joi_1.default.date().iso(),
            dateTo: joi_1.default.date().iso().min(joi_1.default.ref('dateFrom')),
        }),
        userId: joi_1.default.object({
            id: joi_1.default.string().uuid().required(),
        }),
        appointmentId: joi_1.default.object({
            id: joi_1.default.string().uuid().required(),
        }),
        serviceId: joi_1.default.object({
            id: joi_1.default.string().uuid().required(),
        }),
        productId: joi_1.default.object({
            id: joi_1.default.string().uuid().required(),
        }),
        paymentId: joi_1.default.object({
            id: joi_1.default.string().uuid().required(),
        }),
        barberId: joi_1.default.object({
            barberId: joi_1.default.string().uuid().required(),
        }),
        clientId: joi_1.default.object({
            clientId: joi_1.default.string().uuid().required(),
        }),
    };
}
exports.ValidationMiddleware = ValidationMiddleware;
//# sourceMappingURL=validation.middleware.js.map