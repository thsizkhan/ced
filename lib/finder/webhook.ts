import { createHmac, timingSafeEqual } from 'node:crypto';

/** Checks the signature Resend puts on its webhooks (Svix format). */
export function verifyWebhook(secret: string, headers: Headers, body: string, now = Date.now()): boolean {
  const id = headers.get('svix-id');
  const ts = headers.get('svix-timestamp');
  const sent = headers.get('svix-signature');
  if (!secret || !id || !ts || !sent) return false;
  if (!(Math.abs(now / 1000 - Number(ts)) < 300)) return false;
  const want = createHmac('sha256', Buffer.from(secret.replace(/^whsec_/, ''), 'base64')).update(`${id}.${ts}.${body}`).digest();
  return sent.split(' ').some(part => {
    const [version, sig] = part.split(',');
    const got = Buffer.from(sig ?? '', 'base64');
    return version === 'v1' && got.length === want.length && timingSafeEqual(got, want);
  });
}
