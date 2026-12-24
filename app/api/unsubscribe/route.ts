import { NextResponse } from 'next/server';
import { config } from '@/lib/finder/config';
import { store } from '@/lib/finder/db';

/** Stops marketing emails. Also answers the one-click unsubscribe that mail apps send. */
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get('t') ?? '';
  if (!/^[\w-]{20,60}$/.test(token)) return NextResponse.json({ ok: false }, { status: 400 });
  if (config.demo) return NextResponse.json({ ok: true });
  try {
    const { subscribers } = await store();
    const res = await subscribers.updateOne({ token }, { $set: { marketing: 'unsubscribed', updatedAt: new Date() } });
    return NextResponse.json({ ok: res.matchedCount === 1 }, { status: res.matchedCount ? 200 : 404 });
  } catch (err) {
    console.error('[unsubscribe]', err instanceof Error ? err.message : err);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
