import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createSession, hashPassword } from '@/lib/auth';
import { z } from 'zod';

const signupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    display_name: z.string().optional(),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password, display_name } = signupSchema.parse(body);

        if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
            return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
        }

        try {
            const existingUser = await prisma.user.findUnique({
                where: { email },
            });

            if (existingUser) {
                return NextResponse.json({ error: 'User already exists' }, { status: 400 });
            }

            const hashedPassword = await hashPassword(password);
            const user = await prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    display_name: display_name || email.split('@')[0],
                    role: 'USER',
                },
            });

            await createSession(user.id, user.role);

            return NextResponse.json({ success: true, user: { id: user.id, email: user.email, role: user.role } });
        } catch (dbError) {
            const errorDetails = dbError instanceof Error ? {
                message: dbError.message,
                name: dbError.name,
                stack: dbError.stack
            } : dbError;
            console.error('Database error in signup:', JSON.stringify(errorDetails, null, 2));
            
            if (dbError && typeof dbError === 'object' && 'code' in dbError) {
                if (dbError.code === 'P2002') {
                    return NextResponse.json({ error: 'User already exists' }, { status: 400 });
                }
                if (dbError.code === 'P1001' || dbError.code === 'P1000' || dbError.code === 'P1003') {
                    return NextResponse.json({ 
                        error: 'Database connection failed. Please update DATABASE_URL in Vercel to use connection pooling (port 6543). See SUPABASE_SETUP.md for instructions.' 
                    }, { status: 503 });
                }
            }
            
            const errorMessage = dbError instanceof Error ? dbError.message : String(dbError);
            console.error('Full error details:', {
                error: errorMessage,
                hasDatabaseUrl: !!process.env.DATABASE_URL,
                databaseUrlPreview: process.env.DATABASE_URL ? 
                    process.env.DATABASE_URL.substring(0, 30) + '...' : 'not set',
                usesPooling: process.env.DATABASE_URL?.includes('6543') || process.env.DATABASE_URL?.includes('pgbouncer')
            });
            
            return NextResponse.json({ 
                error: 'Database connection failed',
                hint: 'Check Vercel function logs for details. Ensure DATABASE_URL uses connection pooling (port 6543).'
            }, { status: 503 });
        }
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues }, { status: 400 });
        }
        console.error('Signup error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
