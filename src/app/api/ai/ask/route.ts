import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { MOCK_PRODUCTS } from '@/lib/mock-data';
import { Product } from '@/types';

function generateFallbackAnswer(product: Product, message: string): string {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('apr') || lowerMessage.includes('rate') || lowerMessage.includes('interest')) {
        return `The APR (Annual Percentage Rate) for ${product.name} is ${product.rate_apr}%. This is a competitive rate for ${product.type} loans from ${product.bank}.`;
    }
    
    if (lowerMessage.includes('tenure') || lowerMessage.includes('duration') || lowerMessage.includes('month') || lowerMessage.includes('year')) {
        return `${product.name} offers a flexible tenure ranging from ${product.tenure_min_months} months to ${product.tenure_max_months} months (${Math.floor(product.tenure_max_months / 12)} years).`;
    }
    
    if (lowerMessage.includes('income') || lowerMessage.includes('salary')) {
        return `The minimum income requirement for ${product.name} is ₹${product.min_income.toLocaleString('en-IN')}.`;
    }
    
    if (lowerMessage.includes('credit') || lowerMessage.includes('score') || lowerMessage.includes('cibil')) {
        return `To be eligible for ${product.name}, you need a minimum credit score of ${product.min_credit_score}.`;
    }
    
    if (lowerMessage.includes('prepayment') || lowerMessage.includes('close') || lowerMessage.includes('early')) {
        return `Prepayment is ${product.prepayment_allowed ? 'allowed' : 'not allowed'} for ${product.name}. ${product.prepayment_allowed ? 'You can close the loan early without significant penalties.' : 'Early closure may incur charges.'}`;
    }
    
    if (lowerMessage.includes('processing') || lowerMessage.includes('fee')) {
        return `The processing fee for ${product.name} is ${product.processing_fee_pct}% of the loan amount.`;
    }
    
    if (lowerMessage.includes('document') || lowerMessage.includes('doc')) {
        return `${product.name} requires ${product.docs_level.toLowerCase()} documentation. ${product.docs_level.toLowerCase() === 'low' || product.docs_level.toLowerCase() === 'minimal' ? 'This makes the application process quick and easy.' : 'Standard documentation is required for verification.'}`;
    }
    
    if (lowerMessage.includes('disbursal') || lowerMessage.includes('time') || lowerMessage.includes('how long')) {
        return `The disbursal time for ${product.name} is ${product.disbursal_speed}.`;
    }
    
    return `Based on the details for ${product.name} from ${product.bank}: The APR is ${product.rate_apr}%, minimum income required is ₹${product.min_income.toLocaleString('en-IN')}, and minimum credit score is ${product.min_credit_score}. The loan tenure ranges from ${product.tenure_min_months} to ${product.tenure_max_months} months. ${product.summary || ''}`;
}

const chatSchema = z.object({
    productId: z.string(),
    message: z.string(),
    history: z.array(z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string()
    })).optional()
});

const productCache = new Map<string, { product: Product; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000;

async function getProduct(productId: string): Promise<Product | null> {
    const cached = productCache.get(productId);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.product;
    }

    let product: Product | null = null;
    try {
        if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('user:password')) {
            const dbProduct = await prisma.product.findUnique({
                where: { id: productId }
            });
            if (dbProduct) {
                product = {
                    ...dbProduct,
                    rate_apr: dbProduct.rate_apr.toString(),
                    min_income: Number(dbProduct.min_income),
                    processing_fee_pct: dbProduct.processing_fee_pct.toString(),
                } as Product;
            }
        }
    } catch (e) {
    }

    if (!product) {
        product = MOCK_PRODUCTS.find(p => p.id === productId) || null;
    }
    if (product) {
        productCache.set(productId, { product, timestamp: Date.now() });
    }

    return product;
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { productId, message, history } = chatSchema.parse(body);

        if (!message.trim()) {
            return NextResponse.json({ error: 'Message cannot be empty' }, { status: 400 });
        }

        const product = await getProduct(productId);

        if (!product) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        const context = `Product: ${product.name} by ${product.bank}
Type: ${product.type}
APR: ${product.rate_apr}%
Min Income: ₹${product.min_income.toLocaleString('en-IN')}
Min Credit Score: ${product.min_credit_score}
Tenure: ${product.tenure_min_months}-${product.tenure_max_months} months
Processing Fee: ${product.processing_fee_pct}%
Prepayment: ${product.prepayment_allowed ? 'Allowed' : 'Not Allowed'}
Disbursal: ${product.disbursal_speed}
Docs: ${product.docs_level}
${product.summary ? `Summary: ${product.summary}` : ''}`;

        const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
        const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

        let answer: string;
        const citedFields: string[] = [];

        if (GEMINI_API_KEY) {
            try {
                const recentHistory = history?.slice(-5).map(msg => ({
                    role: msg.role === 'user' ? 'user' : 'model',
                    parts: [{ text: msg.content }]
                })) || [];

                const prompt = `You are a helpful loan assistant. Answer ONLY based on this product info. If info is unavailable, say so politely.

${context}

Question: ${message}

Give a clear, concise answer.`;

                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

                const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [
                            ...recentHistory,
                            { role: 'user', parts: [{ text: prompt }] }
                        ],
                        generationConfig: {
                            maxOutputTokens: 500,
                            temperature: 0.7,
                        }
                    }),
                    signal: controller.signal
                });

                clearTimeout(timeoutId);

                if (response.ok) {
                    const data = await response.json();
                    answer = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || generateFallbackAnswer(product, message);
                    
                    const answerLower = answer.toLowerCase();
                    if (answerLower.includes('apr') || answerLower.includes('rate')) citedFields.push('rate_apr');
                    if (answerLower.includes('tenure') || answerLower.includes('month')) citedFields.push('tenure_max_months', 'tenure_min_months');
                    if (answerLower.includes('income')) citedFields.push('min_income');
                    if (answerLower.includes('credit')) citedFields.push('min_credit_score');
                    if (answerLower.includes('prepayment')) citedFields.push('prepayment_allowed');
                    if (answerLower.includes('processing') || answerLower.includes('fee')) citedFields.push('processing_fee_pct');
                } else {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.error?.message || 'API request failed');
                }
            } catch (apiError) {
                if (apiError instanceof Error && apiError.name === 'AbortError') {
                    console.error('Gemini API timeout');
                } else {
                    console.error('Gemini API error:', apiError);
                }
                answer = generateFallbackAnswer(product, message);
            }
        } else {
            answer = generateFallbackAnswer(product, message);
        }

        return NextResponse.json({
            answer,
            cited_fields: citedFields.length > 0 ? citedFields : ['rate_apr', 'tenure_max_months']
        });

    } catch (error) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
}
