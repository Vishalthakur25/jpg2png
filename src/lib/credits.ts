import connectDB from '@/lib/db';

import AnonymousUser, { IAnonymousUser } from '@/models/AnonymousUser';
import CreditTransaction from '@/models/CreditTransaction';
import GlobalConfig from '@/models/GlobalConfig';
import { NextRequest } from 'next/server';


const COOKIE_NAME = 'device_id';

/**
 * Get or initialize global configuration
 */
export async function getConfig() {
    await connectDB();
    let config = await GlobalConfig.findOne({ key: 'credit_settings' });
    if (!config) {
        config = await GlobalConfig.create({
            key: 'credit_settings',
            anonymousDefaultCredits: 10,
            registeredDefaultCredits: 10,
            subscriptionCredits: 100,
        });
    } else if (config.anonymousDefaultCredits === 5) {
        // Migration: Update old default to new default of 10
        config.anonymousDefaultCredits = 10;
        await config.save();
    }
    return config;
}

/**
 * Initialize or get an anonymous user based on device ID
 */
export async function getOrInitAnonymousUser(deviceId: string, fingerprint?: string): Promise<IAnonymousUser> {
    await connectDB();

    let anonUser = await AnonymousUser.findOne({ deviceId });

    if (!anonUser && fingerprint) {
        // Fallback: Check if fingerprint exists (Anti-abuse)
        anonUser = await AnonymousUser.findOne({ fingerprint });
    }

    if (!anonUser) {
        const config = await getConfig();
        anonUser = await AnonymousUser.create({
            deviceId,
            creditsRemaining: config.anonymousDefaultCredits,
            fingerprint,
        });
    } else {
        // Daily Refresh Logic
        const lastActive = new Date(anonUser.lastActive);
        const today = new Date();
        const isNewDay = lastActive.toDateString() !== today.toDateString();

        if (isNewDay) {
            const config = await getConfig();
            anonUser.creditsRemaining = config.anonymousDefaultCredits;
        }

        // Update last active
        anonUser.lastActive = new Date();
        await anonUser.save();
    }

    return anonUser;
}

/**
 * Get credits for a user
 */
export async function getCredits(identifier: { deviceId?: string }) {
    await connectDB();

    if (identifier.deviceId) {
        const anonUser = await AnonymousUser.findOne({ deviceId: identifier.deviceId });
        return anonUser ? anonUser.creditsRemaining : 0;
    }
    return 0;
}

/**
 * Deduct credits from a user
 */
export async function deductCredits(
    identifier: { deviceId?: string },
    amount: number = 1,
    action: string,
    metadata?: any
): Promise<{ success: boolean; remaining: number; error?: string }> {
    await connectDB();

    let currentCredits = 0;
    let updateTarget: any = null;

    if (identifier.deviceId) {
        updateTarget = await AnonymousUser.findOne({ deviceId: identifier.deviceId });
        if (!updateTarget) return { success: false, remaining: 0, error: 'Anonymous user not found' };
        currentCredits = updateTarget.creditsRemaining;
    } else {
        return { success: false, remaining: 0, error: 'No identifier provided' };
    }

    if (currentCredits < amount) {
        return { success: false, remaining: currentCredits, error: 'Insufficient credits' };
    }

    // Deduct
    updateTarget.creditsRemaining -= amount;
    await updateTarget.save();

    // Log transaction
    await CreditTransaction.create({
        anonymousId: identifier.deviceId,
        amount: -amount,
        action,
        metadata,
    });

    return { success: true, remaining: updateTarget.creditsRemaining };
}

/**
 * Admin: Add/Remove credits
 */
export async function adjustCredits(
    identifier: { deviceId?: string },
    amount: number, // Positive to add, negative to remove (admin override)
    adminId: string,
    reason: string
) {
    await connectDB();

    let updateTarget: any = null;

    if (identifier.deviceId) {
        updateTarget = await AnonymousUser.findOne({ deviceId: identifier.deviceId });
    }

    if (!updateTarget) {
        throw new Error('User not found');
    }

    updateTarget.creditsRemaining += amount;
    await updateTarget.save();

    await CreditTransaction.create({
        anonymousId: identifier.deviceId,
        amount,
        action: 'admin_adjustment',
        metadata: { adminId, reason },
    });

    return updateTarget.creditsRemaining;
}

/**
 * Middleware helper to check and deduct credits for API routes
 */
export async function checkAndDeductCredits(request: NextRequest, action: string) {
    await connectDB();

    let deviceId = request.cookies.get(COOKIE_NAME)?.value;
    const fingerprint = request.headers.get('x-device-fingerprint') || undefined;

    if (!deviceId) {
        return { success: false, error: 'Session not initialized. Please refresh.' };
    }
    // Ensure anonymous record exists, potentially linking via fingerprint
    await getOrInitAnonymousUser(deviceId, fingerprint);

    // Determine cost
    // Requirement: Anonymous users = 2 credits per usage
    const cost = 2;

    return await deductCredits({ deviceId }, cost, action);
}
