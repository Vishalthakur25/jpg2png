import { NextRequest, NextResponse } from 'next/server';

// Rate limiting middleware
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(maxRequests = 10, windowMs = 60000) {
    return async (req: NextRequest, handler: () => Promise<NextResponse>) => {
        const ip = req.headers.get('x-forwarded-for') || 'unknown';
        const now = Date.now();
        const record = rateLimitMap.get(ip);

        if (record) {
            if (now < record.resetTime) {
                if (record.count >= maxRequests) {
                    return NextResponse.json(
                        { error: 'Too many requests' },
                        { status: 429 }
                    );
                }
                record.count++;
            } else {
                rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
            }
        } else {
            rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
        }

        return handler();
    };
}
