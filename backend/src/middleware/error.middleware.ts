/**
 * Global Error Handler Middleware
 * Centralized error handling for the application
 */

import { Request, Response, NextFunction } from 'express';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { ZodError } from 'zod';
import { ApiResponse } from '@/types/global.types';

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public errorCode?: string;

  constructor(
    message: string,
    statusCode: number = 500,
    errorCode?: string,
    isOperational: boolean = true
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal server error';
  let errorCode = 'INTERNAL_ERROR';
  let isOperational = false;

  // Handle different types of errors
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errorCode = error.errorCode || 'APP_ERROR';
    isOperational = error.isOperational;
  } else if (error instanceof PrismaClientKnownRequestError) {
    statusCode = 400;
    message = handlePrismaError(error);
    errorCode = 'DATABASE_ERROR';
    isOperational = true;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = 'Validation error';
    errorCode = 'VALIDATION_ERROR';
    isOperational = true;
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = error.message;
    errorCode = 'VALIDATION_ERROR';
    isOperational = true;
  } else if (error.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Unauthorized access';
    errorCode = 'UNAUTHORIZED';
    isOperational = true;
  } else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    errorCode = 'INVALID_TOKEN';
    isOperational = true;
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    errorCode = 'TOKEN_EXPIRED';
    isOperational = true;
  }

  // Log error for debugging (only in development)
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

  // Prepare error response
  const errorResponse: ApiResponse = {
    success: false,
    message,
    error: errorCode,
    timestamp: new Date().toISOString(),
  };

  // Add error details in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.data = {
      stack: error.stack,
      originalMessage: error.message,
    };
  }

  res.status(statusCode).json(errorResponse);
};

const handlePrismaError = (error: PrismaClientKnownRequestError): string => {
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

export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  const error = new AppError(
    `Route ${req.originalUrl} not found`,
    404,
    'ROUTE_NOT_FOUND',
    true
  );
  next(error);
};

export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};