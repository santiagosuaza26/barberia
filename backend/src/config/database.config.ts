/**
 * Database Configuration
 * Handles Prisma client initialization and database connection
 */

import { PrismaClient } from '@prisma/client';

class DatabaseConfig {
  private static instance: DatabaseConfig;
  private prisma: PrismaClient;

  private constructor() {
    this.prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
      errorFormat: 'pretty',
    });

    // Graceful shutdown
    process.on('beforeExit', async () => {
      await this.disconnect();
    });
  }

  public static getInstance(): DatabaseConfig {
    if (!DatabaseConfig.instance) {
      DatabaseConfig.instance = new DatabaseConfig();
    }
    return DatabaseConfig.instance;
  }

  public getClient(): PrismaClient {
    return this.prisma;
  }

  public async initialize(): Promise<void> {
    try {
      await this.prisma.$connect();
    } catch (error) {
      console.error('Database connection failed:', error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    try {
      await this.prisma.$disconnect();
    } catch (error) {
      console.error('Database disconnection failed:', error);
    }
  }

  public async healthCheck(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const config = DatabaseConfig.getInstance();
export const prisma = config.getClient();