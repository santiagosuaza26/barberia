import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';
import { config } from '../src/config/database.config';

const prisma = new PrismaClient();

// Global setup function for Jest
export async function setup() {
  console.log('🚀 Starting global test setup...');
  await startTestDatabase();
  await setupTestDatabase();
}

// Global teardown function for Jest
export async function teardown() {
  console.log('🛑 Starting global test teardown...');
  await cleanupTestDatabase();
  await stopTestDatabase();
}

export async function setupTestDatabase() {
  try {
    console.log('🔄 Setting up test database...');

    // Run Prisma migrations
    execSync('npx prisma migrate deploy', {
      cwd: process.cwd(),
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: 'postgresql://test:test@localhost:5433/barber_test' }
    });

    console.log('✅ Test database setup completed');
  } catch (error) {
    console.error('❌ Failed to setup test database:', error);
    throw error;
  }
}

export async function cleanupTestDatabase() {
  try {
    console.log('🧹 Cleaning up test database...');

    // Clear all data from test database
    const tablenames = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename FROM pg_tables WHERE schemaname='public'
    `;

    for (const { tablename } of tablenames) {
      if (tablename !== '_prisma_migrations') {
        await prisma.$queryRaw(`TRUNCATE TABLE "${tablename}" CASCADE;` as any);
      }
    }

    console.log('✅ Test database cleanup completed');
  } catch (error) {
    console.error('❌ Failed to cleanup test database:', error);
    throw error;
  }
}

export async function startTestDatabase() {
  try {
    console.log('🐳 Starting test database...');
    execSync('docker-compose -f docker-compose.test.yml up -d', {
      cwd: process.cwd(),
      stdio: 'inherit'
    });

    // Wait for database to be ready
    let retries = 30;
    while (retries > 0) {
      try {
        await prisma.$connect();
        console.log('✅ Test database is ready');
        return;
      } catch (error) {
        retries--;
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    throw new Error('Test database failed to start');
  } catch (error) {
    console.error('❌ Failed to start test database:', error);
    throw error;
  }
}

export async function stopTestDatabase() {
  try {
    console.log('🛑 Stopping test database...');
    execSync('docker-compose -f docker-compose.test.yml down -v', {
      cwd: process.cwd(),
      stdio: 'inherit'
    });
    console.log('✅ Test database stopped');
  } catch (error) {
    console.error('❌ Failed to stop test database:', error);
  }
}