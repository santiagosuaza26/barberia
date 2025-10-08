import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
export declare class ValidationMiddleware {
    static validateBody: (schema: Joi.ObjectSchema) => (req: Request, res: Response, next: NextFunction) => void;
    static validateQuery: (schema: Joi.ObjectSchema) => (req: Request, res: Response, next: NextFunction) => void;
    static validateParams: (schema: Joi.ObjectSchema) => (req: Request, res: Response, next: NextFunction) => void;
    static validateRequest: (schemas: {
        body?: Joi.ObjectSchema;
        query?: Joi.ObjectSchema;
        params?: Joi.ObjectSchema;
    }) => (req: Request, res: Response, next: NextFunction) => void;
    static sanitizeInput: (req: Request, res: Response, next: NextFunction) => void;
    static schemas: {
        uuid: Joi.StringSchema<string>;
        pagination: Joi.ObjectSchema<any>;
        dateRange: Joi.ObjectSchema<any>;
        userId: Joi.ObjectSchema<any>;
        appointmentId: Joi.ObjectSchema<any>;
        serviceId: Joi.ObjectSchema<any>;
        productId: Joi.ObjectSchema<any>;
        paymentId: Joi.ObjectSchema<any>;
        barberId: Joi.ObjectSchema<any>;
        clientId: Joi.ObjectSchema<any>;
    };
}
//# sourceMappingURL=validation.middleware.d.ts.map