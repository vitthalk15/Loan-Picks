import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | {
        product: {
            findMany: () => Promise<never[]>;
            findUnique: () => Promise<null>;
            create: () => Promise<Record<string, never>>;
            update: () => Promise<Record<string, never>>;
            delete: () => Promise<Record<string, never>>;
        };
        user: {
            findUnique: () => Promise<null>;
            create: () => Promise<Record<string, never>>;
        };
        $connect: () => Promise<void>;
        $disconnect: () => Promise<void>;
    };
};

let prisma: PrismaClient | {
    product: {
        findMany: () => Promise<never[]>;
        findUnique: () => Promise<null>;
        create: () => Promise<Record<string, never>>;
        update: () => Promise<Record<string, never>>;
        delete: () => Promise<Record<string, never>>;
    };
    user: {
        findUnique: () => Promise<null>;
        create: () => Promise<Record<string, never>>;
    };
    $connect: () => Promise<void>;
    $disconnect: () => Promise<void>;
};

if (globalForPrisma.prisma) {
    prisma = globalForPrisma.prisma;
} else {
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { PrismaClient } = require('@prisma/client');
        prisma = new PrismaClient({
            log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
            datasources: {
                db: {
                    url: process.env.DATABASE_URL,
                },
            },
        });
        
        if (process.env.NODE_ENV !== 'production') {
            globalForPrisma.prisma = prisma;
        }
    } catch (e) {
        console.warn("Prisma Client failed to load. Using Stub.", e);
        prisma = {
            product: {
                findMany: async () => [],
                findUnique: async () => null,
                create: async () => { throw new Error('Database not configured'); },
                update: async () => { throw new Error('Database not configured'); },
                delete: async () => { throw new Error('Database not configured'); },
            },
            user: {
                findUnique: async () => null,
                create: async () => { throw new Error('Database not configured'); },
            },
            $connect: async () => { },
            $disconnect: async () => { },
        };
    }
}

export { prisma };
