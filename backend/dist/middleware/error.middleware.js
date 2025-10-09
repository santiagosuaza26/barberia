"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = exports.notFoundHandler = exports.errorHandler = exports.AppError = void 0;
const library_1 = require("@prisma/client/runtime/library");
const zod_1 = require("zod");
class AppError extends Error {
    statusCode;
    isOperational;
    errorCode;
    constructor(message, statusCode = 500, errorCode, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.isOperational = isOperational;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
const errorHandler = (error, req, res, next) => {
    let statusCode = 500;
    let message = 'Internal server error';
    let errorCode = 'INTERNAL_ERROR';
    let isOperational = false;
    if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
        errorCode = error.errorCode || 'APP_ERROR';
        isOperational = error.isOperational;
    }
    else if (error instanceof library_1.PrismaClientKnownRequestError) {
        statusCode = 400;
        message = handlePrismaError(error);
        errorCode = 'DATABASE_ERROR';
        isOperational = true;
    }
    else if (error instanceof zod_1.ZodError) {
        statusCode = 400;
        message = 'Validation error';
        errorCode = 'VALIDATION_ERROR';
        isOperational = true;
    }
    else if (error.name === 'ValidationError') {
        statusCode = 400;
        message = error.message;
        errorCode = 'VALIDATION_ERROR';
        isOperational = true;
    }
    else if (error.name === 'UnauthorizedError') {
        statusCode = 401;
        message = 'Unauthorized access';
        errorCode = 'UNAUTHORIZED';
        isOperational = true;
    }
    else if (error.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token';
        errorCode = 'INVALID_TOKEN';
        isOperational = true;
    }
    else if (error.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired';
        errorCode = 'TOKEN_EXPIRED';
        isOperational = true;
    }
    if (process.env.NODE_ENV === 'development') {
        console.error('Error occurred:', {
            name: error.name,
            message: error.message,
            stack: error.stack,
            statusCode,
            errorCode,
            url: req.url,
            method: req.method,
            ip: req.ip,
            userAgent: req.get('User-Agent'),
        });
    }
    const errorResponse = {
        success: false,
        message,
        error: errorCode,
        timestamp: new Date().toISOString(),
    };
    if (process.env.NODE_ENV === 'development') {
        errorResponse.data = {
            stack: error.stack,
            originalMessage: error.message,
        };
    }
    res.status(statusCode).json(errorResponse);
};
exports.errorHandler = errorHandler;
const handlePrismaError = (error) => {
    switch (error.code) {
        case 'P2002':
            return 'Unique constraint violation. This record already exists.';
        case 'P2025':
            return 'Record not found.';
        case 'P2003':
            return 'Foreign key constraint failed.';
        case 'P2014':
            return 'Invalid ID provided.';
        case 'P1008':
            return 'Database connection timeout.';
        case 'P1001':
            return 'Database server unreachable.';
        case 'P2028':
            return 'Transaction API error.';
        default:
            return 'Database operation failed.';
    }
};
const notFoundHandler = (req, res, next) => {
    const error = new AppError(`Route ${req.originalUrl} not found`, 404, 'ROUTE_NOT_FOUND', true);
    next(error);
};
exports.notFoundHandler = notFoundHandler;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
//# sourceMappingURL=error.middleware.js.map