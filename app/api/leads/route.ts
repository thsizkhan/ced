import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import { estimate, sanitizeInputs } from '@/lib/estimate';
import { getService } from '@/lib/services';
import { areaFactor } from '@/lib/areas';
import { estimateEmail, sendEmail } from '@/lib/email';

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, { count: number; resetAt: number }>();

function limited(ip: string): boolean {
  const now = Date.now();
  hits.forEach((v, k) => { if (v.resetAt <= now) hits.delete(k); });
  const cur = hits.get(ip);
  if (!cur) { hits.set(ip, { count: 1, resetAt: now + WINDOW_MS }); return false; }
  if (cur.count >= MAX_PER_WINDOW) return true;
  cur.count += 1;
  return false;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

let client: MongoClient | null = null;
async function saveLead(doc: Record<string, unknown>) {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.info('[leads] MONGODB_URI not set; lead not stored', { service: doc.service, zip: doc.zip });
    return false;
  }
  client ??= new MongoClient(uri);
  await client.db('truequotehomes').collection('calculator_leads').insertOne(doc);
  return true;
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  if (limited(ip)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a minute and try again.' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const service = typeof body.service === 'string' ? getService(body.service) : null;
  if (!service) return NextResponse.json({ error: 'Unknown service.' }, { status: 400 });

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  const zip = typeof body.zip === 'string' ? body.zip.trim() : '';
  if (!/^\d{5}$/.test(zip)) return NextResponse.json({ error: 'Please enter a 5-digit US ZIP code.' }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ error: 'Consent is required to email your estimate.' }, { status: 400 });

  const inputs = sanitizeInputs(service.slug, body.inputs);
  if (!inputs) return NextResponse.json({ error: 'Please check the calculator values.' }, { status: 400 });

  const area = typeof body.area === 'string' ? body.area.slice(0, 60) : 'us';
  const est = estimate(service.slug, inputs, areaFactor(area));

  const utm: Record<string, string> = {};
  if (body.utm && typeof body.utm === 'object') {
    for (const [k, v] of Object.entries(body.utm as Record<string, unknown>)) {
      if (/^(utm_[a-z]+|sub[1-5])$/.test(k) && typeof v === 'string') utm[k] = v.slice(0, 100);
    }
  }

  let emailed = false;
  try {
    emailed = await sendEmail(email, estimateEmail(service.name, `/${service.slug}`, est));
  } catch (err) {
    console.error('[leads] email failed', err);
  }

  try {
    await saveLead({
      createdAt: new Date(),
      email,
      zip,
      service: service.slug,
      area,
      inputs,
      estimateLow: est.low,
      estimateHigh: est.high,
      page: typeof body.page === 'string' ? body.page.slice(0, 200) : null,
      utm,
      consent: {
        email: true,
        text: 'Email me this estimate and occasional home cost tips from TrueQuote Homes. Unsubscribe anytime.',
        at: new Date(),
        ip,
        userAgent: request.headers.get('user-agent')?.slice(0, 300) ?? null,
      },
      emailStatus: emailed ? 'sent' : 'skipped',
    });
  } catch (err) {
    console.error('[leads] save failed', err);
  }

  return NextResponse.json({ estimate: est, emailed });
}
