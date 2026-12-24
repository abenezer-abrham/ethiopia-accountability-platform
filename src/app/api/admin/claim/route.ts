import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';

function safeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    const limit = checkRateLimit(`admin_claim:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many attempts. Please wait ${limit.retryAfterSeconds}s and try again.` },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const rawCode = typeof body?.code === 'string' ? body.code.trim() : '';

    if (!rawCode) {
      return NextResponse.json(
        { error: 'Please enter an invitation key.' },
        { status: 400 }
      );
    }

    const adminCode = process.env.ADMIN_INVITE_CODE?.trim();
    const modCode = process.env.MOD_INVITE_CODE?.trim();

    if (!adminCode && !modCode) {
      return NextResponse.json(
        {
          error:
            'Invitation key claiming is disabled until ADMIN_INVITE_CODE or MOD_INVITE_CODE is configured on the server.',
        },
        { status: 503 }
      );
    }

    if (adminCode && safeEquals(rawCode, adminCode)) {
      return NextResponse.json({ valid: true, role: 'admin' });
    }

    if (modCode && safeEquals(rawCode, modCode)) {
      return NextResponse.json({ valid: true, role: 'moderator' });
    }

    return NextResponse.json(
      {
        error:
          'Invalid or expired Admin Invitation Key. Please request a valid key from the platform owner.',
      },
      { status: 403 }
    );
  } catch (err) {
    console.error('[admin/claim] verification error:', err);
    return NextResponse.json(
      { error: 'Unable to verify invitation key right now. Please try again.' },
      { status: 500 }
    );
  }
}
