"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const database_config_1 = require("./config/database.config");
const security_config_1 = require("./config/security.config");
const swagger_config_1 = require("./config/swagger.config");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const users_routes_1 = __importDefault(require("./routes/users.routes"));
const services_routes_1 = __importDefault(require("./routes/services.routes"));
const appointments_routes_1 = __importDefault(require("./routes/appointments.routes"));
const inventory_routes_1 = __importDefault(require("./routes/inventory.routes"));
const payments_routes_1 = __importDefault(require("./routes/payments.routes"));
const reports_routes_1 = __importDefault(require("./routes/reports.routes"));
const settings_routes_1 = __importDefault(require("./routes/settings.routes"));
const error_middleware_1 = require("./middleware/error.middleware");
const not_found_middleware_1 = require("./middleware/not-found.middleware");
const logger_middleware_1 = require("./middleware/logger.middleware");
class App {
    app;
    constructor() {
        this.app = (0, express_1.default)();
        this.initializeMiddleware();
        this.initializeRoutes();
        this.initializeErrorHandling();
    }
    initializeMiddleware() {
        this.app.use((0, helmet_1.default)(security_config_1.securityConfig.helmet));
        this.app.use((0, cors_1.default)(security_config_1.securityConfig.cors));
        this.app.use((0, express_rate_limit_1.default)(security_config_1.securityConfig.rateLimit));
        this.app.use(express_1.default.json({ limit: '10mb' }));
        this.app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
        this.app.use((0, compression_1.default)());
        this.app.use(logger_middleware_1.requestLogger);
        this.app.get('/health', (req, res) => {
            res.status(200).json({
                status: 'OK',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                version: process.env.npm_package_version || '1.0.0',
                environment: process.env.NODE_ENV || 'development'
            });
        });
    }
    initializeRoutes() {
        const API_VERSION = process.env.API_PREFIX || '/api/v1';
        this.app.use(`${API_VERSION}/auth`, auth_routes_1.default);
        this.app.use(`${API_VERSION}/users`, users_routes_1.default);
        this.app.use(`${API_VERSION}/services`, services_routes_1.default);
        this.app.use(`${API_VERSION}/appointments`, appointments_routes_1.default);
        this.app.use(`${API_VERSION}/inventory`, inventory_routes_1.default);
        this.app.use(`${API_VERSION}/payments`, payments_routes_1.default);
        this.app.use(`${API_VERSION}/reports`, reports_routes_1.default);
        this.app.use(`${API_VERSION}/settings`, settings_routes_1.default);
        this.app.use('/api-docs', swagger_config_1.swaggerConfig.ui);
        this.app.use('/api-docs-json', swagger_config_1.swaggerConfig.specs);
    }
    initializeErrorHandling() {
        this.app.use(not_found_middleware_1.notFoundHandler);
        this.app.use(error_middleware_1.errorHandler);
    }
    async initializeDatabase() {
        try {
            await database_config_1.config.initialize();
            console.log('✅ Database connection established successfully');
        }
        catch (error) {
            console.error('❌ Database connection failed:', error);
            process.exit(1);
        }
    }
    listen(port = 3001) {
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
const app = new App();
exports.default = app;
if (require.main === module) {
    const PORT = parseInt(process.env.PORT || '3001', 10);
    app.initializeDatabase().then(() => {
        app.listen(PORT);
    });
}
//# sourceMappingURL=app.js.map