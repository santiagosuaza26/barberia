/**
 * Validation Middleware
 * Handles request data validation using Joi schemas
 */

import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { AppError } from '@/middleware/error.middleware';

export class ValidationMiddleware {
  /**
   * Validate request body
   */
  public static validateBody = (schema: Joi.ObjectSchema) =>
    (req: Request, res: Response, next: NextFunction): void => {
      try {
        const { error, value } = schema.validate(req.body, {
          abortEarly: false,
          stripUnknown: true,
          convert: true,
        });

        if (error) {
          const errorMessages = error.details.map(detail => detail.message.replace(/"/g, ''));
          throw new AppError(
            `Validation error: ${errorMessages.join(', ')}`,
            400,
            'VALIDATION_ERROR'
          );
        }

        req.body = value;
        next();
      } catch (error) {
        next(error);
      }
    };

  /**
   * Validate request query parameters
   */
  public static validateQuery = (schema: Joi.ObjectSchema) =>
    (req: Request, res: Response, next: NextFunction): void => {
      try {
        const { error, value } = schema.validate(req.query, {
          abortEarly: false,
          stripUnknown: true,
          convert: true,
        });

        if (error) {
          const errorMessages = error.details.map(detail => detail.message.replace(/"/g, ''));
          throw new AppError(
            `Query validation error: ${errorMessages.join(', ')}`,
            400,
            'VALIDATION_ERROR'
          );
        }

        req.query = value;
        next();
      } catch (error) {
        next(error);
      }
    };

  /**
   * Validate request parameters
   */
  public static validateParams = (schema: Joi.ObjectSchema) =>
    (req: Request, res: Response, next: NextFunction): void => {
      try {
        const { error, value } = schema.validate(req.params, {
          abortEarly: false,
          stripUnknown: true,
          convert: true,
        });

        if (error) {
          const errorMessages = error.details.map(detail => detail.message.replace(/"/g, ''));
          throw new AppError(
            `Parameter validation error: ${errorMessages.join(', ')}`,
            400,
            'VALIDATION_ERROR'
          );
        }

        req.params = value;
        next();
      } catch (error) {
        next(error);
      }
    };

  /**
   * Validate entire request (body, query, params)
   */
  public static validateRequest = (schemas: {
    body?: Joi.ObjectSchema;
    query?: Joi.ObjectSchema;
    params?: Joi.ObjectSchema;
  }) =>
    (req: Request, res: Response, next: NextFunction): void => {
      try {
        const errors: string[] = [];

        // Validate body
        if (schemas.body) {
          const { error } = schemas.body.validate(req.body, { abortEarly: false });
          if (error) {
            errors.push(...error.details.map(detail => `Body: ${detail.message.replace(/"/g, '')}`));
          }
        }

        // Validate query
        if (schemas.query) {
          const { error } = schemas.query.validate(req.query, { abortEarly: false });
          if (error) {
            errors.push(...error.details.map(detail => `Query: ${detail.message.replace(/"/g, '')}`));
          }
        }

        // Validate params
        if (schemas.params) {
          const { error } = schemas.params.validate(req.params, { abortEarly: false });
          if (error) {
            errors.push(...error.details.map(detail => `Params: ${detail.message.replace(/"/g, '')}`));
          }
        }

        if (errors.length > 0) {
          throw new AppError(
            `Validation error: ${errors.join(', ')}`,
            400,
            'VALIDATION_ERROR'
          );
        }

        next();
      } catch (error) {
        next(error);
      }
    };

  /**
   * Sanitize input data
   */
  public static sanitizeInput = (req: Request, res: Response, next: NextFunction): void => {
    const sanitizeString = (str: string): string => {
      return str
        .trim()
        .replace(/[<>]/g, '') // Remove potential HTML tags
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+=/gi, ''); // Remove event handlers
    };

    const sanitizeObject = (obj: any): any => {
      if (typeof obj === 'string') {
        return sanitizeString(obj);
      }

      if (Array.isArray(obj)) {
        return obj.map(sanitizeObject);
      }

      if (obj && typeof obj === 'object') {
        const sanitized: any = {};
        for (const [key, value] of Object.entries(obj)) {
          sanitized[key] = sanitizeObject(value);
        }
        return sanitized;
      }

      return obj;
    };

    // Sanitize body
    if (req.body) {
      req.body = sanitizeObject(req.body);
    }

    // Sanitize query
    if (req.query) {
      req.query = sanitizeObject(req.query);
    }

    next();
  };

  /**
   * Common validation schemas
   */
  public static schemas = {
    // UUID validation
    uuid: Joi.string().uuid().required(),

    // Pagination
    pagination: Joi.object({
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(10),
    }),

    // Date filters
    dateRange: Joi.object({
      dateFrom: Joi.date().iso(),
      dateTo: Joi.date().iso().min(Joi.ref('dateFrom')),
    }),

    // User ID parameter
    userId: Joi.object({
      id: Joi.string().uuid().required(),
    }),

    // Appointment ID parameter
    appointmentId: Joi.object({
      id: Joi.string().uuid().required(),
    }),

    // Service ID parameter
    serviceId: Joi.object({
      id: Joi.string().uuid().required(),
    }),

    // Product ID parameter
    productId: Joi.object({
      id: Joi.string().uuid().required(),
    }),

    // Payment ID parameter
    paymentId: Joi.object({
      id: Joi.string().uuid().required(),
    }),

    // Barber ID parameter
    barberId: Joi.object({
      barberId: Joi.string().uuid().required(),
    }),

    // Client ID parameter
    clientId: Joi.object({
      clientId: Joi.string().uuid().required(),
    }),
  };
}