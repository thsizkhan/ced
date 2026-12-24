import type { Project } from './db';
import { GENERAL_GUIDE, HAZARD, detectServices, finderService, type Guide } from './services';

export type ReportSection = {
  service: string;
  title: string;
  understood: string;
  costFactors: string[];
  savings: string[];
  questions: string[];
};

export type Report = {
  source: 'gpt' | 'fallback';
  model?: string;
  summary: string;
  sections: ReportSection[];
  nextSteps: string[];
  /** The visitor's text mentions a possible emergency. */
  hazard: boolean;
};

export const MAX_SECTIONS = 5;

export const freeText = (p: Pick<Project, 'text' | 'notes'>) => [p.text, p.notes].filter(Boolean).join('\n');

/** Services the visitor picked, then others their own words mention. */
export function allServices(p: Pick<Project, 'services' | 'text' | 'notes'>): string[] {
  const list = [...new Set([...p.services, ...detectServices(freeText(p))])];
  const named = list.filter(s => s !== 'other');
  return (named.length ? named : ['other']).slice(0, MAX_SECTIONS);
}

export function serviceName(slug: string): string {
  return slug === 'other' ? 'Your project' : finderService(slug)?.name ?? 'Your project';
}

function joinNames(slugs: string[]): string {
  const names = slugs.map(s => serviceName(s).toLowerCase());
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function understood(slug: string, p: Project): string {
  if (slug !== p.services[0]) return `You told us you also need help with ${serviceName(slug).toLowerCase()}.`;
  const known = [p.scope, p.detail].filter(a => a && !/not sure/i.test(a));
  return known.length ? `Your answers: ${known.join(' · ')}.` : 'You’re still working out exactly what this project needs, and that’s fine at this stage.';
}

export function fallbackSection(slug: string, p: Project): ReportSection {
  const guide: Guide = finderService(slug)?.guide ?? GENERAL_GUIDE;
  return { service: slug, title: serviceName(slug), understood: understood(slug, p), ...guide };
}

const TIMING: Record<string, string> = {
  'As soon as possible': 'You want to start soon, so request written quotes now and ask each contractor for their earliest start date.',
  'Within 3 months': 'You have a little time, so use it to compare written quotes before you commit.',
  'More than 3 months': 'You have time on your side. Ask contractors when they are least busy and whether that changes the price.',
  'Just researching': 'You’re still researching, so start by writing down what you need and what you can leave for later.',
};

/** Report built only from our own guidance. Used when GPT is off, over budget or fails. */
export function fallbackReport(p: Project): Report {
  const slugs = allServices(p);
  const what = slugs[0] === 'other' ? 'home project' : `${joinNames(slugs)} project${slugs.length > 1 ? 's' : ''}`;
  return {
    source: 'fallback',
    summary: `Here is your guide to your ${what}: what affects the cost, where you may be able to save, and what to ask before you spend money. ${TIMING[p.timeline] ?? ''}`.trim(),
    sections: slugs.map(s => fallbackSection(s, p)),
    nextSteps: [
      'Write a short description of the work and give every contractor the same one.',
      'Get at least three written, itemized quotes, and compare what each one includes.',
      'Check licenses where your state requires them, proof of insurance and recent references.',
      'Agree on the payment schedule in writing, and avoid paying the full price up front.',
    ],
    hazard: HAZARD.test(freeText(p)),
  };
}

// ---- Checks on what GPT writes ----

const LINK = /https?:|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|us|info|biz|gov|edu)\b/i;
const CONTACT = /[^\s@]+@[^\s@]+\.[a-z]{2,}|(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/i;
const PROMISE = /\bguarantee(d|s)?\b(?=[^.]*\b(sav|lowest|price|cost))|\blimited[- ]time\b|\bcoupon\b|\bpromo code\b/i;
const MONEY = /(?:[$€£]\s?\d[\d,.]*\s?k?\b)|(?:\b\d[\d,.]*\s?k?\s?(?:dollars|usd|bucks)\b)/gi;
const PERCENT = /\d[\d.,]*\s?(?:%|percent\b)/gi;
const digits = (s: string) => {
  const n = parseFloat(s.replace(/[^\d.]/g, '').replace(/\.$/, ''));
  return String(/\d\s?k\b/i.test(s) ? n * 1000 : n);
};

/** Reason the text must not be sent, or null when it is fine. Amounts are allowed only if the visitor gave them. */
export function problemIn(text: string, visitorText: string): string | null {
  if (LINK.test(text)) return 'link';
  if (CONTACT.test(text)) return 'contact details';
  if (PROMISE.test(text)) return 'promise';
  const given = new Set((visitorText.match(/\d[\d,.]*\s?k?\b/gi) ?? []).map(digits));
  for (const m of [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? [])]) {
    if (!given.has(digits(m))) return 'unsupported figure';
  }
  return null;
}
