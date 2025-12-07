import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Product } from '@/types';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ product_id: string }> }
) {
    try {
        const { product_id } = await params;
        const dbProduct = await prisma.product.findUnique({
            where: { id: product_id },
        });

        if (!dbProduct) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        const product: Product = {
            ...dbProduct,
            rate_apr: dbProduct.rate_apr.toString(),
            min_income: Number(dbProduct.min_income),
            processing_fee_pct: dbProduct.processing_fee_pct.toString(),
        } as Product;

        return NextResponse.json(product);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ product_id: string }> }
) {
    try {
        const { product_id } = await params;
        const body = await request.json();
        const dbProduct = await prisma.product.update({
            where: { id: product_id },
            data: {
                ...body,
                rate_apr: body.rate_apr ? parseFloat(body.rate_apr) : undefined,
                min_income: body.min_income ? parseFloat(body.min_income) : undefined,
                min_credit_score: body.min_credit_score ? parseInt(body.min_credit_score) : undefined,
            },
        });

        const product: Product = {
            ...dbProduct,
            rate_apr: dbProduct.rate_apr.toString(),
            min_income: Number(dbProduct.min_income),
            processing_fee_pct: dbProduct.processing_fee_pct.toString(),
        } as Product;

        return NextResponse.json(product);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ product_id: string }> }
) {
    try {
        const { product_id } = await params;
        await prisma.product.delete({
            where: { id: product_id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
    }
}
