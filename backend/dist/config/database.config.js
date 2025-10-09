"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = exports.config = void 0;
const client_1 = require("@prisma/client");
class DatabaseConfig {
    static instance;
    prisma;
    constructor() {
        this.prisma = new client_1.PrismaClient({
            log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
            errorFormat: 'pretty',
        });
        process.on('beforeExit', async () => {
            await this.disconnect();
        });
    }
    static getInstance() {
        if (!DatabaseConfig.instance) {
            DatabaseConfig.instance = new DatabaseConfig();
        }
        return DatabaseConfig.instance;
    }
    getClient() {
        return this.prisma;
    }
    async initialize() {
        try {
            await this.prisma.$connect();
        }
        catch (error) {
            console.error('Database connection failed:', error);
            throw error;
        }
    }
    async disconnect() {
        try {
            await this.prisma.$disconnect();
        }
        catch (error) {
            console.error('Database disconnection failed:', error);
        }
    }
    async healthCheck() {
        try {
            await this.prisma.$queryRaw `SELECT 1`;
            return true;
        }
        catch (error) {
            return false;
        }
    }
}
exports.config = DatabaseConfig.getInstance();
exports.prisma = exports.config.getClient();
//# sourceMappingURL=database.config.js.map