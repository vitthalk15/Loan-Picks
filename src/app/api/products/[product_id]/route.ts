import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
    request: Request,
    { params }: { params: { product_id: string } }
) {
    try {
        const product = await prisma.product.findUnique({
            where: { id: params.product_id },
        });

        if (!product) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        return NextResponse.json(product);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: { product_id: string } }
) {
    try {
        const body = await request.json();
        const product = await prisma.product.update({
            where: { id: params.product_id },
            data: {
                ...body,
                rate_apr: body.rate_apr ? parseFloat(body.rate_apr) : undefined,
                min_income: body.min_income ? parseFloat(body.min_income) : undefined,
                min_credit_score: body.min_credit_score ? parseInt(body.min_credit_score) : undefined,
            },
        });

        return NextResponse.json(product);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { product_id: string } }
) {
    try {
        await prisma.product.delete({
            where: { id: params.product_id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
    }
}
