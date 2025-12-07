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
    prisma = new PrismaClient();
} catch (e) {
    console.warn("Prisma Client failed to load. Using Stub.", e);
    prisma = {
        product: {
            findMany: async () => [],
            findUnique: async () => null,
            create: async () => ({}),
            update: async () => ({}),
            delete: async () => ({}),
        },
        user: {
            findUnique: async () => null,
            create: async () => ({}),
        },
        $connect: async () => { },
        $disconnect: async () => { },
    }
}

export { prisma };
