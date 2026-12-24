import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { config } from '@/lib/finder/config';
import { runDue } from '@/lib/finder/deliver';

export const maxDuration = 300;

/** Called every few minutes by the schedule in vercel.json, which sends CRON_SECRET. */
export async function GET(request: Request) {
  const given = Buffer.from(request.headers.get('authorization') ?? '');
  const wanted = Buffer.from(`Bearer ${config.cronSecret}`);
  if (!config.cronSecret || given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return NextResponse.json({ error: 'Not allowed.' }, { status: 401 });
  }
  return NextResponse.json(await runDue());
}
