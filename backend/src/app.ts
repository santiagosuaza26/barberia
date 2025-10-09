/**
 * BarberConnect Backend API
 * Main application entry point
 */

import express from 'express';
import cors from 'cors';
import { config } from './config/database.config';
import { swaggerConfig } from './config/swagger.config';

// Import routes
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/users.routes';
import serviceRoutes from './routes/services.routes';
import appointmentRoutes from './routes/appointments.routes';
import inventoryRoutes from './routes/inventory.routes';
import paymentRoutes from './routes/payments.routes';
import reportRoutes from './routes/reports.routes';
import settingsRoutes from './routes/settings.routes';

// Import middleware
import { errorHandler } from './middleware/error.middleware';
import { notFoundHandler } from './middleware/not-found.middleware';
import { requestLogger } from './middleware/logger.middleware';

class App {
  public app: express.Application;

  constructor() {
    this.app = express();
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddleware(): void {
    // Minimal middleware setup for debugging
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Enhanced CORS configuration for local development
    this.app.use(cors({
      origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or file:// URLs)
        if (!origin) return callback(null, true);

        // Allow specific localhost origins
        const allowedOrigins = [
          'http://localhost:3000',
          'http://localhost:3001',
          'http://127.0.0.1:3000',
          'http://127.0.0.1:3001',
          'null' // This allows file:// protocol
        ];

        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        // For development, also allow any localhost origin
        if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
          return callback(null, true);
        }

        // Reject other origins
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
      optionsSuccessStatus: 200 // Some legacy browsers choke on 204
    }));

    // Request logging
    this.app.use(requestLogger);

    // All other middlewares commented out for debugging
    // this.app.use(helmet(securityConfig.helmet));
    // this.app.use(rateLimit(securityConfig.rateLimit));
    // this.app.use(compression());

    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development'
      });
    });

    // Test endpoint for debugging JSON parsing issues - Raw body handling
    this.app.post('/test-json', (req, res) => {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', () => {
        console.log('Raw body received:', body);
        try {
          const parsedBody = JSON.parse(body);
          res.status(200).json({
            success: true,
            message: 'JSON parsing test successful',
            data: parsedBody,
            rawBody: body,
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
          res.status(400).json({
            success: false,
            message: 'JSON parsing failed',
            error: errorMessage,
            rawBody: body,
            timestamp: new Date().toISOString()
          });
        }
      });
    });
  }

  private initializeRoutes(): void {
    // API versioning
    const API_VERSION = process.env.API_PREFIX || '/api/v1';

    // Route mounting
    this.app.use(`${API_VERSION}/auth`, authRoutes);
    this.app.use(`${API_VERSION}/users`, userRoutes);
    this.app.use(`${API_VERSION}/services`, serviceRoutes);
    this.app.use(`${API_VERSION}/appointments`, appointmentRoutes);
    this.app.use(`${API_VERSION}/inventory`, inventoryRoutes);
    this.app.use(`${API_VERSION}/payments`, paymentRoutes);
    this.app.use(`${API_VERSION}/reports`, reportRoutes);
    this.app.use(`${API_VERSION}/settings`, settingsRoutes);

    // Swagger documentation
    this.app.use('/api-docs', swaggerConfig.ui);
    this.app.use('/api-docs-json', swaggerConfig.specs);
  }

  private initializeErrorHandling(): void {
    // 404 handler
    this.app.use(notFoundHandler);

    // Global error handler
    this.app.use(errorHandler);
  }

  public async initializeDatabase(): Promise<void> {
    try {
      // Initialize database connection
      await config.initialize();
      console.log('✅ Database connection established successfully');
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      process.exit(1);
    }
  }

  public listen(port: number = 3001): void {
    this.app.listen(port, () => {
      console.log(`
🚀 BarberConnect Backend Server Started!
📍 Running on: http://localhost:${port}
📚 API Documentation: http://localhost:${port}/api-docs
🔧 Environment: ${process.env.NODE_ENV || 'development'}
⚡ Health Check: http://localhost:${port}/health
      `);
    });
  }
}

// Create and export app instance
const app = new App();
export default app;

// Start server if this file is run directly
if (require.main === module) {
  const PORT = parseInt(process.env.PORT || '3001', 10);

  // Initialize database and start server
  app.initializeDatabase().then(() => {
    app.listen(PORT);
  });
}