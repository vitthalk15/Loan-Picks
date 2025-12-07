import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-change-me-in-production';
const key = new TextEncoder().encode(JWT_SECRET);

export async function middleware(request: NextRequest) {
    const session = request.cookies.get('session')?.value;
    const path = request.nextUrl.pathname;

    let payload = null;
    if (session) {
        try {
            const { payload: p } = await jwtVerify(session, key, { algorithms: ['HS256'] });
            payload = p;
        } catch (e) {
        }
    }

    if (path.startsWith('/login') || path.startsWith('/signup')) {
        if (payload) {
            return NextResponse.redirect(new URL('/dashboard', request.url));
        }
        return NextResponse.next();
    }

    if (path.startsWith('/dashboard') || path.startsWith('/admin')) {
        if (!payload) {
            const url = new URL('/login', request.url);
            url.searchParams.set('callbackUrl', path);
            return NextResponse.redirect(url);
        }

        if (path.startsWith('/admin') && payload.role !== 'ADMIN') {
            return NextResponse.redirect(new URL('/dashboard', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/admin/:path*', '/login', '/signup'],
};
