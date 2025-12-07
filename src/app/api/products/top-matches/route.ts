
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { MOCK_PRODUCTS } from '@/lib/mock-data';

export async function GET() {
    try {
        try {
            if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
                throw new Error("No DB");
            }
            const products = await prisma.product.findMany({
                orderBy: { rate_apr: 'asc' },
                take: 5
            });
            if (products.length > 0) {
                return NextResponse.json(products);
            }
            throw new Error("No products in DB");
        } catch (e) {
            const sortedProducts = [...MOCK_PRODUCTS].sort((a, b) => 
                Number(a.rate_apr) - Number(b.rate_apr)
            );
            return NextResponse.json(sortedProducts.slice(0, 5));
        }
    } catch (error) {
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
