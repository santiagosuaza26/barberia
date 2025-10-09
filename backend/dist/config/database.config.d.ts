import { PrismaClient } from '@prisma/client';
declare class DatabaseConfig {
    private static instance;
    private prisma;
    private constructor();
    static getInstance(): DatabaseConfig;
    getClient(): PrismaClient;
    initialize(): Promise<void>;
    disconnect(): Promise<void>;
    healthCheck(): Promise<boolean>;
}
export declare const config: DatabaseConfig;
export declare const prisma: PrismaClient<import(".prisma/client").Prisma.PrismaClientOptions, never, import("@prisma/client/runtime/library").DefaultArgs>;
export {};
//# sourceMappingURL=database.config.d.ts.map