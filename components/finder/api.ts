import type { Answers } from '@/lib/finder/input';
import type { Source } from '@/lib/finder/db';

export type Status = 'preparing' | 'sent' | 'failed' | 'demo' | 'unchanged';
export type Result = { ok: true; status?: Status } | { ok: false; error: string };

export type Payload = {
  key: string;
  action: 'save' | 'email' | 'finish' | 'status' | 'correct';
  answers?: Answers;
  source?: Source;
  step?: number;
  email?: string;
  marketing?: boolean;
  zip?: string;
  notes?: string;
  website?: string;
};

export async function call(payload: Payload): Promise<Result> {
  try {
    const res = await fetch('/api/finder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    return (await res.json()) as Result;
  } catch {
    return { ok: false, error: 'We couldn’t connect. Check your connection and try again.' };
  }
}

/** Random questionnaire key. Only this browser knows it. */
export function newKey(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const LANDING = 'tq_landing';

/** Remembers the first page and campaign tags of this visit, so they survive a click through to the Finder. */
export function rememberLanding(): void {
  try {
    if (sessionStorage.getItem(LANDING)) return;
    const campaign: Record<string, string> = {};
    new URLSearchParams(location.search).forEach((v, k) => {
      if (/^(utm_|sub[1-5]$|fbclid$|ttclid$|gclid$)/.test(k)) campaign[k] = v.slice(0, 300);
    });
    let referrer = '';
    try {
      const host = new URL(document.referrer).hostname;
      if (host !== location.hostname) referrer = host;
    } catch { /* no referrer */ }
    sessionStorage.setItem(LANDING, JSON.stringify({ landing: location.pathname, referrer, campaign }));
  } catch { /* storage is off: the visit is simply not attributed */ }
}

export function readLanding(): Source {
  try {
    return JSON.parse(sessionStorage.getItem(LANDING) ?? '{}') as Source;
  } catch {
    return {};
  }
}
