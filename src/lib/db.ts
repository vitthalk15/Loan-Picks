import { PrismaClient } from '@prisma/client';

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

try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaClient } = require('@prisma/client');
    prisma = new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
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
    }
}

export { prisma };
