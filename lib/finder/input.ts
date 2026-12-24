import type { Source } from './db';
import { SERVICE_SLUGS, TIMELINES, questionsFor } from './services';

export type Answers = { services: string[]; text: string; scope: string; detail: string; timeline: string };

const EMAIL_RE = /^[^\s@<>()",;:\\[\]]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

// Strips control characters, which have no place in answers or email content.
export const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max) : '';

export function parseEmail(v: unknown): string | null {
  const e = clean(v, 260).toLowerCase();
  return e.length <= 254 && EMAIL_RE.test(e) ? e : null;
}

export const isKey = (v: unknown): v is string =>
  typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);

/** Keeps only known services and listed answer options. */
export function parseAnswers(v: unknown): Answers {
  const a = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const services = [...new Set(Array.isArray(a.services) ? a.services : [])].filter(
    (s): s is string => typeof s === 'string' && SERVICE_SLUGS.includes(s),
  );
  const q = questionsFor(services[0] ?? '');
  const pick = (x: unknown, options: string[]) => (typeof x === 'string' && options.includes(x) ? x : '');
  return {
    services,
    text: clean(a.text, 500),
    scope: pick(a.scope, q.scope.options),
    detail: pick(a.detail, q.detail.options),
    timeline: pick(a.timeline, TIMELINES),
  };
}

const CAMPAIGN = /^(utm_(source|medium|campaign|content|term)|sub[1-5]|fbclid|ttclid|gclid)$/;

export function parseSource(v: unknown): Source {
  const s = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const out: Source = {};
  const from = clean(s.from, 120);
  if (/^[a-z0-9-]+$/.test(from)) out.from = from;
  if (s.cta === 'top' || s.cta === 'mid' || s.cta === 'end') out.cta = s.cta;
  const landing = clean(s.landing, 200);
  if (landing.startsWith('/')) out.landing = landing.split('?')[0];
  const referrer = clean(s.referrer, 200);
  if (/^[a-z0-9.-]+$/i.test(referrer)) out.referrer = referrer;
  if (s.campaign && typeof s.campaign === 'object') {
    const c: Record<string, string> = {};
    for (const [k, val] of Object.entries(s.campaign)) if (CAMPAIGN.test(k) && clean(val, 300)) c[k] = clean(val, 300);
    if (Object.keys(c).length) out.campaign = c;
  }
  return out;
}
