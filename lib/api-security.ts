import { NextResponse } from 'next/server';

const buckets = new Map<string, { count: number; resetAt: number }>();

function allowedOrigins() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  return new Set([
    configured,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://trendhoodshop.vercel.app',
  ].filter(Boolean));
}

export function originAllowed(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  return allowedOrigins().has(origin.replace(/\/$/, ''));
}

export function rejectDisallowedOrigin(request: Request) {
  return originAllowed(request) ? null : privateJson({ error: 'This origin is not allowed.' }, { status: 403 });
}

export function rateLimit(request: Request, scope: string, limit = 12, windowMs = 60_000) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const key = `${scope}:${forwarded || request.headers.get('x-real-ip') || 'unknown'}`;
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }
  current.count += 1;
  if (current.count > limit) {
    return NextResponse.json({ error: 'Too many requests. Please wait and try again.' }, {
      status: 429,
      headers: { 'Retry-After': String(Math.ceil((current.resetAt - now) / 1000)), 'Cache-Control': 'no-store, private' },
    });
  }
  return null;
}

export function privateJson<T>(body: T, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set('Cache-Control', 'no-store, private');
  headers.set('X-Content-Type-Options', 'nosniff');
  return NextResponse.json(body, { ...init, headers });
}
