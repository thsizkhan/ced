import { NextResponse } from 'next/server';
import { config } from '@/lib/finder/config';
import { store, type EmailJob } from '@/lib/finder/db';
import { verifyWebhook } from '@/lib/finder/webhook';

const STATUS: Record<string, NonNullable<EmailJob['delivery']>> = {
  'email.delivered': 'delivered',
  'email.delivery_delayed': 'delayed',
  'email.bounced': 'bounced',
  'email.complained': 'complained',
  'email.failed': 'failed',
};

/** Resend reports here what happened to each email. */
export async function POST(request: Request) {
  const body = await request.text();
  if (!verifyWebhook(config.resendWebhookSecret, request.headers, body)) return NextResponse.json({ error: 'Not allowed.' }, { status: 401 });

  const event = JSON.parse(body) as { type?: string; data?: { email_id?: string } };
  const delivery = STATUS[event.type ?? ''];
  if (!delivery || !event.data?.email_id) return NextResponse.json({ ok: true });

  const { emails, subscribers } = await store();
  const job = await emails.findOneAndUpdate(
    // A late "delayed" must not replace a final result.
    { providerId: event.data.email_id, ...(delivery === 'delayed' ? { delivery: { $exists: false } } : {}) },
    { $set: { delivery } },
  );
  // Never market to an address that bounced or marked us as spam.
  if (job && (delivery === 'bounced' || delivery === 'complained')) {
    await subscribers.updateOne({ _id: job.subscriberId, marketing: 'subscribed' }, { $set: { marketing: 'unsubscribed', updatedAt: new Date() } });
  }
  return NextResponse.json({ ok: true });
}
