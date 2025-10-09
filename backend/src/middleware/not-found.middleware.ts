/**
 * 404 Not Found Handler Middleware
 * Handles requests to non-existent routes
 */

import { Request, Response, NextFunction } from 'express';

export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    error: 'ROUTE_NOT_FOUND',
    timestamp: new Date().toISOString(),
  });
};