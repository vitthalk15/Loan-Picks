import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { MOCK_PRODUCTS } from '@/lib/mock-data';
import { Product } from '@/types';

export async function GET() {
    try {
        try {
            if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
                throw new Error("No DB");
            }
            const dbProducts = await prisma.product.findMany({
                orderBy: { rate_apr: 'asc' },
                take: 5
            });
            if (dbProducts.length > 0) {
                const products: Product[] = dbProducts.map(p => ({
                    ...p,
                    rate_apr: p.rate_apr.toString(),
                    min_income: Number(p.min_income),
                    processing_fee_pct: p.processing_fee_pct.toString(),
                })) as Product[];
                return NextResponse.json(products);
            }
            console.warn("Database is empty. Serving Mock Data.");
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
