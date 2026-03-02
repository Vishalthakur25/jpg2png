import { NextRequest, NextResponse } from 'next/server';
import { getOrInitAnonymousUser } from '@/lib/credits';
import { cookies } from 'next/headers';


export async function GET(req: NextRequest) {
    try {
        const cookieStore = await cookies();
        let deviceId = cookieStore.get('device_id')?.value;
        const fingerprint = req.headers.get('x-device-fingerprint') || undefined;

        if (!deviceId) {
            deviceId = crypto.randomUUID();
            // In a real app we would set a secure HTTP-only cookie,
            // but for anonymous use a regular cookie is fine
        }

        const user = await getOrInitAnonymousUser(deviceId, fingerprint);

        const response = NextResponse.json({
            credits: user.creditsRemaining,
            isAnonymous: true,
            deviceId: user.deviceId,
        });

        // Ensure cookie is set
        if (!cookieStore.has('device_id')) {
            response.cookies.set('device_id', deviceId, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 60 * 60 * 24 * 365 * 10, // 10 years
            });
        }

        return response;
    } catch (error: any) {
        console.error('Fetch credits error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch credits balance' },
            { status: 500 }
        );
    }
}
