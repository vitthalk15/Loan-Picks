import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { MOCK_PRODUCTS } from '@/lib/mock-data';
import { z } from 'zod';
import { Product } from '@/types';

const filterSchema = z.object({
    search: z.string().optional(),
    min_income: z.coerce.number().optional(),
    min_credit_score: z.coerce.number().optional(),
    max_apr: z.coerce.number().optional(),
    type: z.string().optional(),
});

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const filters = Object.fromEntries(searchParams.entries());
        const validFilters = filterSchema.parse(filters);

        const getMockData = () => {
            let results = MOCK_PRODUCTS;
            if (validFilters.search) {
                const s = validFilters.search.toLowerCase();
                results = results.filter(p =>
                    p.bank.toLowerCase().includes(s) ||
                    p.name.toLowerCase().includes(s)
                );
            }
            if (validFilters.type) results = results.filter(p => p.type === validFilters.type);
            if (validFilters.max_apr) results = results.filter(p => Number(p.rate_apr) <= (validFilters.max_apr as number));
            if (validFilters.min_income) results = results.filter(p => p.min_income <= (validFilters.min_income as number));
            if (validFilters.min_credit_score) results = results.filter(p => p.min_credit_score <= (validFilters.min_credit_score as number));
            return results;
        };

        if (!process.env.DATABASE_URL ||
            process.env.DATABASE_URL.includes('user:password') ||
            process.env.DATABASE_URL.includes('stub')) {
            console.warn("Invalid DATABASE_URL detected. Serving Mock Data.");
            return NextResponse.json(getMockData());
        }

        try {
            const where: {
                OR?: Array<{ bank?: { contains: string; mode: 'insensitive' }; name?: { contains: string; mode: 'insensitive' } }>;
                type?: string;
                min_income?: { lte: number };
                min_credit_score?: { lte: number };
                rate_apr?: { lte: number };
            } = {};
            
            if (validFilters.search) {
                where.OR = [
                    { bank: { contains: validFilters.search, mode: 'insensitive' } },
                    { name: { contains: validFilters.search, mode: 'insensitive' } }
                ];
            }
            if (validFilters.type) where.type = validFilters.type;
            if (validFilters.min_income) where.min_income = { lte: validFilters.min_income };
            if (validFilters.min_credit_score) where.min_credit_score = { lte: validFilters.min_credit_score };
            if (validFilters.max_apr) where.rate_apr = { lte: validFilters.max_apr };

            const dbProducts = await prisma.product.findMany({ where });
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
            return NextResponse.json(getMockData());
        } catch (dbError) {
            console.error("Database query failed:", dbError);
            return NextResponse.json(getMockData());
        }
    } catch (globalError) {
        console.error("Critical API Error:", globalError);
        try {
            return NextResponse.json(MOCK_PRODUCTS);
        } catch (e) {
            return NextResponse.json({ error: "Server Error" }, { status: 500 });
        }
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const product = await prisma.product.create({
            data: {
                ...body,
                rate_apr: parseFloat(body.rate_apr),
                min_income: parseFloat(body.min_income),
                min_credit_score: parseInt(body.min_credit_score),
                tenure_min_months: 6,
                tenure_max_months: 60,
                processing_fee_pct: 1,
            }
        });
        return NextResponse.json(product);
    } catch (error) {
        // console.error(error);
        return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
    }
}
