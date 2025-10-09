import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { config } from 'dotenv';

// Cargar variables de entorno
config();

// Interfaces mejoradas con validación
interface SeedUser {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'ADMIN' | 'BARBER' | 'CLIENT';
  status: 'ACTIVE' | 'INACTIVE';
}

interface SeedService {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  category: 'CORTE' | 'BARBA' | 'COMBO';
  isActive: boolean;
  features: string;
}

interface WorkingHours {
  monday: { open: string; close: string };
  tuesday: { open: string; close: string };
  wednesday: { open: string; close: string };
  thursday: { open: string; close: string };
  friday: { open: string; close: string };
  saturday: { open: string; close: string };
  sunday: { open: string; close: string };
}

interface EmailSettings {
  smtpHost: string;
  smtpPort: number;
  fromEmail: string;
  fromName: string;
}

// Enums para mejor mantenibilidad
enum SeedStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS'
}

// Configuración mejorada con validación de entorno
const SEED_CONFIG = {
  passwords: {
    default: process.env.SEED_DEFAULT_PASSWORD || 'TempPass123!',
    admin: process.env.SEED_ADMIN_PASSWORD || 'AdminPass123!',
  },
  bcryptRounds: parseInt(process.env.SEED_BCRYPT_ROUNDS || '12'),
  batchSize: parseInt(process.env.SEED_BATCH_SIZE || '10'),
  retryAttempts: parseInt(process.env.SEED_RETRY_ATTEMPTS || '3'),
  retryDelay: parseInt(process.env.SEED_RETRY_DELAY || '1000'),
  business: {
    name: process.env.BUSINESS_NAME || 'Cavalheiro Club for Men',
    address: process.env.BUSINESS_ADDRESS || 'Calle Principal 123, Ciudad Ejemplo',
    phone: process.env.BUSINESS_PHONE || '+1234567890',
    email: process.env.BUSINESS_EMAIL || 'info@barberconnect.com',
    colors: {
      primary: process.env.PRIMARY_COLOR || '#8B4513',
      secondary: process.env.SECONDARY_COLOR || '#D2691E',
    },
  },
  workingHours: {
    monday: { open: '09:00', close: '19:00' },
    tuesday: { open: '09:00', close: '19:00' },
    wednesday: { open: '09:00', close: '19:00' },
    thursday: { open: '09:00', close: '19:00' },
    friday: { open: '09:00', close: '20:00' },
    saturday: { open: '08:00', close: '18:00' },
    sunday: { open: '00:00', close: '00:00' },
  } as WorkingHours,
  emailSettings: {
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: parseInt(process.env.SMTP_PORT || '587'),
    fromEmail: process.env.SMTP_FROM_EMAIL || 'noreply@barberconnect.com',
    fromName: process.env.SMTP_FROM_NAME || 'BarberConnect',
  } as EmailSettings,
} as const;

// Datos de seed organizados
const SEED_USERS: SeedUser[] = [
  {
    firstName: 'Admin',
    lastName: 'BarberConnect',
    email: 'admin@barberconnect.com',
    role: 'ADMIN',
    status: 'ACTIVE',
  },
  {
    firstName: 'Carlos',
    lastName: 'Rodríguez',
    email: 'barber1@barberconnect.com',
    phone: '+1234567890',
    role: 'BARBER',
    status: 'ACTIVE',
  },
  {
    firstName: 'Miguel',
    lastName: 'González',
    email: 'barber2@barberconnect.com',
    phone: '+1234567891',
    role: 'BARBER',
    status: 'ACTIVE',
  },
  {
    firstName: 'Ana',
    lastName: 'Martínez',
    email: 'client1@barberconnect.com',
    phone: '+1234567892',
    role: 'CLIENT',
    status: 'ACTIVE',
  },
  {
    firstName: 'Luis',
    lastName: 'Hernández',
    email: 'client2@barberconnect.com',
    phone: '+1234567893',
    role: 'CLIENT',
    status: 'ACTIVE',
  },
];

const SEED_SERVICES: SeedService[] = [
  {
    id: 'corte-service-id',
    name: 'Corte de Cabello',
    description: 'Corte de cabello profesional con técnicas modernas',
    duration: 45,
    price: 25000,
    category: 'CORTE',
    isActive: true,
    features: 'Lavado incluido, Secado profesional, Consulta de estilo',
  },
  {
    id: 'barba-service-id',
    name: 'Arreglo de Barba',
    description: 'Recorte y arreglo profesional de barba',
    duration: 30,
    price: 15000,
    category: 'BARBA',
    isActive: true,
    features: 'Recorte preciso, Hidratación, Toalla caliente',
  },
  {
    id: 'combo-service-id',
    name: 'Combo Completo',
    description: 'Corte de cabello + arreglo de barba',
    duration: 75,
    price: 35000,
    category: 'COMBO',
    isActive: true,
    features: 'Corte de cabello, Arreglo de barba, Lavado y secado, Productos premium',
  },
];

// Clase mejorada para logging
class SeedLogger {
  private startTime: number;

  constructor() {
    this.startTime = Date.now();
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    const elapsed = Date.now() - this.startTime;
    return `[${timestamp}] [${level}] (+${elapsed}ms) ${message}`;
  }

  info(message: string): void {
    console.log(this.formatMessage(LogLevel.INFO, message));
  }

  warn(message: string): void {
    console.warn(this.formatMessage(LogLevel.WARN, message));
  }

  error(message: string): void {
    console.error(this.formatMessage(LogLevel.ERROR, message));
  }

  success(message: string): void {
    console.log(this.formatMessage(LogLevel.SUCCESS, message));
  }
}

// Utilidades mejoradas
class SeedUtils {
  /**
   * Valida el formato de email
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Valida que los datos de usuario sean correctos
   */
  static validateUser(user: SeedUser): void {
    if (!user.firstName?.trim()) {
      throw new Error(`Nombre inválido para usuario: ${user.email}`);
    }
    if (!user.lastName?.trim()) {
      throw new Error(`Apellido inválido para usuario: ${user.email}`);
    }
    if (!SeedUtils.isValidEmail(user.email)) {
      throw new Error(`Email inválido: ${user.email}`);
    }
    if (!['ADMIN', 'BARBER', 'CLIENT'].includes(user.role)) {
      throw new Error(`Rol inválido para usuario ${user.email}: ${user.role}`);
    }
  }

  /**
   * Valida que los datos de servicio sean correctos
   */
  static validateService(service: SeedService): void {
    if (!service.name?.trim()) {
      throw new Error(`Nombre de servicio inválido: ${service.id}`);
    }
    if (service.duration <= 0 || service.duration > 480) {
      throw new Error(`Duración inválida para servicio ${service.name}: ${service.duration} minutos`);
    }
    if (service.price < 0) {
      throw new Error(`Precio inválido para servicio ${service.name}: ${service.price}`);
    }
  }

  /**
   * Genera hash de contraseña con reintentos
   */
  static async hashPassword(password: string, rounds: number = SEED_CONFIG.bcryptRounds): Promise<string> {
    if (!password) {
      throw new Error('Password is required for hashing');
    }

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= SEED_CONFIG.retryAttempts; attempt++) {
      try {
        return await bcrypt.hash(password, rounds);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt < SEED_CONFIG.retryAttempts) {
          await this.delay(SEED_CONFIG.retryDelay * attempt);
        }
      }
    }

    throw new Error(`Failed to hash password after ${SEED_CONFIG.retryAttempts} attempts. Last error: ${lastError?.message}`);
  }

  /**
   * Delay utility para reintentos
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Ejecuta operación con reintentos
   */
  static async withRetry<T>(
    operation: () => Promise<T>,
    operationName: string,
    maxAttempts: number = SEED_CONFIG.retryAttempts
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt < maxAttempts) {
          console.warn(`Intento ${attempt} fallido para ${operationName}, reintentando...`);
          await this.delay(SEED_CONFIG.retryDelay * attempt);
        }
      }
    }

    throw new Error(`Operación ${operationName} falló después de ${maxAttempts} intentos. Último error: ${lastError?.message}`);
  }
}

const prisma = new PrismaClient();
const logger = new SeedLogger();

/**
 * Crea usuarios en la base de datos con validación y operaciones optimizadas
 */
async function createUsers(users: SeedUser[]): Promise<void> {
  logger.info(`Creando ${users.length} usuarios...`);

  try {
    // Validar todos los usuarios primero
    users.forEach(SeedUtils.validateUser);

    // Hash de contraseñas en paralelo para mejor rendimiento
    const hashedPasswords = await Promise.all(
      users.map(() => SeedUtils.hashPassword(SEED_CONFIG.passwords.default))
    );

    // Crear usuarios usando operaciones batch más eficientes
    const usersData = users.map((user, index) => ({
      ...user,
      passwordHash: hashedPasswords[index]!,
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    // Procesar en lotes para mejor rendimiento
    const batchSize = SEED_CONFIG.batchSize;
    for (let i = 0; i < usersData.length; i += batchSize) {
      const batch = usersData.slice(i, i + batchSize);

      await SeedUtils.withRetry(async () => {
        await prisma.$transaction(async (tx) => {
          for (const userData of batch) {
            await tx.user.upsert({
              where: { email: userData.email },
              update: {
                updatedAt: new Date(),
              },
              create: userData,
            });
          }
        });
      }, `creación de lote de usuarios ${Math.floor(i / batchSize) + 1}`);
    }

    logger.success(`Usuarios creados exitosamente`);
  } catch (error) {
    logger.error(`Error creando usuarios: ${error}`);
    throw error;
  }
}

/**
 * Crea servicios en la base de datos con validación mejorada
 */
async function createServices(services: SeedService[]): Promise<void> {
  logger.info(`Creando ${services.length} servicios...`);

  try {
    // Validar todos los servicios primero
    services.forEach(SeedUtils.validateService);

    // Procesar servicios en lotes
    const batchSize = SEED_CONFIG.batchSize;
    for (let i = 0; i < services.length; i += batchSize) {
      const batch = services.slice(i, i + batchSize);

      await SeedUtils.withRetry(async () => {
        await prisma.$transaction(async (tx) => {
          for (const service of batch) {
            await tx.service.upsert({
              where: { id: service.id },
              update: {
                updatedAt: new Date(),
              },
              create: {
                ...service,
                createdAt: new Date(),
                updatedAt: new Date(),
              },
            });
          }
        });
      }, `creación de lote de servicios ${Math.floor(i / batchSize) + 1}`);
    }

    logger.success('Servicios creados exitosamente');
  } catch (error) {
    logger.error(`Error creando servicios: ${error}`);
    throw error;
  }
}

/**
 * Crea configuración del sistema con manejo robusto de errores
 */
async function createSystemSettings(): Promise<void> {
  logger.info('Creando configuración del sistema...');

  try {
    // Validar configuración antes de crear
    if (!SEED_CONFIG.business.name?.trim()) {
      throw new Error('Nombre del negocio es requerido');
    }
    if (!SeedUtils.isValidEmail(SEED_CONFIG.business.email)) {
      throw new Error('Email del negocio inválido');
    }

    await SeedUtils.withRetry(async () => {
      await prisma.systemSettings.upsert({
        where: { id: 'default' },
        update: {
          businessName: SEED_CONFIG.business.name,
          address: SEED_CONFIG.business.address,
          phone: SEED_CONFIG.business.phone,
          email: SEED_CONFIG.business.email,
          primaryColor: SEED_CONFIG.business.colors.primary,
          secondaryColor: SEED_CONFIG.business.colors.secondary,
          workingHours: JSON.stringify(SEED_CONFIG.workingHours),
          emailSettings: JSON.stringify(SEED_CONFIG.emailSettings),
          updatedAt: new Date(),
        },
        create: {
          id: 'default',
          businessName: SEED_CONFIG.business.name,
          address: SEED_CONFIG.business.address,
          phone: SEED_CONFIG.business.phone,
          email: SEED_CONFIG.business.email,
          primaryColor: SEED_CONFIG.business.colors.primary,
          secondaryColor: SEED_CONFIG.business.colors.secondary,
          workingHours: JSON.stringify(SEED_CONFIG.workingHours),
          emailSettings: JSON.stringify(SEED_CONFIG.emailSettings),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
    }, 'creación de configuración del sistema');

    logger.success('Configuración del sistema creada exitosamente');
  } catch (error) {
    logger.error(`Error creando configuración del sistema: ${error}`);
    throw error;
  }
}

/**
 * Función principal de seeding mejorada con seguimiento de progreso
 */
async function main(): Promise<void> {
  const startTime = Date.now();

  logger.info('Iniciando proceso de seeding de base de datos...');
  logger.info(`Configuración: bcrypt rounds=${SEED_CONFIG.bcryptRounds}, batch size=${SEED_CONFIG.batchSize}`);

  const progress = {
    total: 3,
    completed: 0,
    failed: 0
  };

  try {
    // Crear usuarios
    try {
      await createUsers(SEED_USERS);
      progress.completed++;
      logger.info(`Progreso: ${progress.completed}/${progress.total} completado`);
    } catch (error) {
      progress.failed++;
      logger.error(`Error en creación de usuarios: ${error}`);
      throw error;
    }

    // Crear servicios
    try {
      await createServices(SEED_SERVICES);
      progress.completed++;
      logger.info(`Progreso: ${progress.completed}/${progress.total} completado`);
    } catch (error) {
      progress.failed++;
      logger.error(`Error en creación de servicios: ${error}`);
      throw error;
    }

    // Crear configuración del sistema
    try {
      await createSystemSettings();
      progress.completed++;
      logger.info(`Progreso: ${progress.completed}/${progress.total} completado`);
    } catch (error) {
      progress.failed++;
      logger.error(`Error en configuración del sistema: ${error}`);
      throw error;
    }

    const duration = Date.now() - startTime;
    logger.success(`¡Base de datos seeded exitosamente en ${duration}ms!`);
    logger.info(`Estadísticas: ${progress.completed} completado, ${progress.failed} fallido`);

    // Mostrar información de cuentas de prueba
    displaySeedCredentials();

  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error(`Error crítico durante el seeding después de ${duration}ms:`);

    // Log detallado del error para debugging
    if (error instanceof Error) {
      logger.error(`Detalles del error: ${JSON.stringify({
        message: error.message,
        stack: error.stack,
        duration: `${duration}ms`,
        progress: `${progress.completed}/${progress.total} completado`
      }, null, 2)}`);
    }

    throw error;
  }
}

/**
 * Muestra las credenciales de las cuentas de prueba
 */
function displaySeedCredentials(): void {
  logger.info('Cuentas de prueba creadas:');
  logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  SEED_USERS.forEach(user => {
    const password = user.role === 'ADMIN'
      ? SEED_CONFIG.passwords.admin
      : SEED_CONFIG.passwords.default;

    logger.info(`${user.role.padEnd(8)}: ${user.email} / ${password}`);
  });

  logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  logger.info(`Total de usuarios: ${SEED_USERS.length}`);
  logger.info(`Total de servicios: ${SEED_SERVICES.length}`);
}

/**
 * Manejo mejorado de errores y cleanup
 */
async function gracefulShutdown(error?: Error): Promise<void> {
  try {
    if (error) {
      logger.error('Seeding fallido, cerrando conexión...');
      process.exit(1);
    } else {
      logger.info('Seeding completado exitosamente');
    }
  } catch (shutdownError) {
    logger.error(`Error durante shutdown: ${shutdownError}`);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar main con manejo mejorado de errores
main()
  .then(() => gracefulShutdown())
  .catch((error) => gracefulShutdown(error));