import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createSession, verifyPassword } from '@/lib/auth';
import { z } from 'zod';

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = loginSchema.parse(body);

        if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
            return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
        }

        try {
            const user = await prisma.user.findUnique({
                where: { email },
            });

            if (!user || !(await verifyPassword(password, user.password))) {
                return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
            }

            await createSession(user.id, user.role);

            return NextResponse.json({ success: true, user: { id: user.id, email: user.email, role: user.role } });
        } catch (dbError) {
            console.error('Database error in login:', dbError);
            return NextResponse.json({ error: 'Database connection failed' }, { status: 503 });
        }
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues }, { status: 400 });
        }
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
