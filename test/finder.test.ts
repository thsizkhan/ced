import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import type { Project } from '../lib/finder/db';
import { esc, reportEmail } from '../lib/finder/email';
import { checkReport } from '../lib/finder/gpt';
import { parseAnswers, parseEmail, parseSource } from '../lib/finder/input';
import { finderHref } from '../lib/finder/link';
import { allServices, fallbackReport, problemIn } from '../lib/finder/report';
import { FINDER_SERVICES, HAZARD, POPULAR, detectServices, prefillAnswers, questionsFor, type FinderService } from '../lib/finder/services';
import { verifyWebhook } from '../lib/finder/webhook';
import { stateFromZip } from '../lib/finder/zip';

const project = (p: Partial<Project> = {}): Project => ({
  _id: 'k', status: 'completed', step: 5, services: ['windows'], text: '', scope: 'Repair windows', detail: '1–2', timeline: 'Within 3 months',
  zip: '73120', state: 'OK', notes: '', source: {}, corrections: 0, createdAt: new Date(), activeAt: new Date(), ...p,
});

test('service list: six popular services, unique slugs, and prefills that match a real option', () => {
  assert.equal(POPULAR.length, 6);
  assert.equal(FINDER_SERVICES.length, 22);
  assert.equal(new Set(FINDER_SERVICES.map(s => s.slug)).size, 22);
  for (const s of FINDER_SERVICES as readonly FinderService[]) {
    for (const p of s.prefill ?? []) assert.ok(questionsFor(s.slug)[p.field].options.includes(p.answer), `${s.slug}: ${p.answer}`);
  }
});

test('free text finds every service it mentions, in order', () => {
  assert.deepEqual(detectServices('A leaking roof and a drafty back door'), ['roofing', 'doors']);
  assert.deepEqual(detectServices('Two windows are drafty, and I also need a new back door'), ['windows', 'doors']);
  assert.deepEqual(detectServices('garage door is stuck'), ['garage-doors']);
  assert.deepEqual(detectServices('replace shower door'), ['bathroom']);
  assert.deepEqual(detectServices('my water heater died'), ['water-heaters']);
  assert.deepEqual(detectServices('need help with the bathroom floor'), ['bathroom', 'flooring']);
  assert.deepEqual(detectServices('something else entirely'), []);
});

test('answers already given in the text are filled in', () => {
  assert.deepEqual(prefillAnswers('windows', 'replace 8 windows'), { scope: 'Replace windows', detail: '6–10' });
  assert.deepEqual(prefillAnswers('windows', 'fix two old windows'), { scope: 'Repair windows', detail: '1–2' });
  assert.deepEqual(prefillAnswers('roofing', 'roof is leaking'), { detail: 'Leak' });
  assert.deepEqual(prefillAnswers('siding', 'new siding'), {});
});

test('hazards from the approved design are caught', () => {
  for (const t of ['gas smell', 'I smell gas', 'sparking wires', 'active flooding', 'ceiling collapse', 'carbon monoxide alarm']) assert.ok(HAZARD.test(t), t);
  assert.ok(!HAZARD.test('replace gas range'));
});

test('input: unknown services, answers and sources are dropped', () => {
  const a = parseAnswers({ services: ['windows', 'nope', 'windows'], scope: 'Hack', detail: '3–5', timeline: 'Just researching', text: 'x\u0000y' });
  assert.deepEqual(a, { services: ['windows'], scope: '', detail: '3–5', timeline: 'Just researching', text: 'xy' });
  assert.deepEqual(parseAnswers(null).services, []);
  assert.deepEqual(parseSource({ from: '<b>', cta: 'left', landing: '/a?email=x', referrer: 'google.com', campaign: { utm_source: 'x', evil: '1', $set: '2' } }), {
    landing: '/a', referrer: 'google.com', campaign: { utm_source: 'x' },
  });
  assert.equal(parseEmail(' Jo.Smith+1@Example.COM '), 'jo.smith+1@example.com');
  for (const bad of ['a@b', 'a b@c.com', 'a@b.com,c@d.com', 'a@b.com\nBcc: x@y.com', '<a@b.com>', {}, null]) assert.equal(parseEmail(bad), null);
});

test('ZIP codes map to states', () => {
  for (const [zip, st] of [['73120', 'OK'], ['73301', 'TX'], ['10001', 'NY'], ['90210', 'CA'], ['02108', 'MA'], ['05501', 'MA'], ['99501', 'AK'], ['00000', '']]) {
    assert.equal(stateFromZip(zip), st, zip);
  }
});

test('Finder links carry services, page and button', () => {
  assert.equal(finderHref('windows', 'standard-window-sizes', 'mid'), '/finder?service=windows&from=standard-window-sizes&cta=mid');
  assert.equal(finderHref(['roofing', 'gutters']), '/finder?service=roofing,gutters');
  assert.equal(finderHref(), '/finder');
});

test('report checks reject links, contacts, promises and invented figures', () => {
  const words = 'my budget is $6,000 or maybe 7k, 20% down';
  for (const ok of ['Protect your $6,000 budget.', 'Keep $7,000 as the ceiling.', 'Paying 20% down', 'Ask for 3 written quotes.', 'Built before 1978', 'Ask what the warranty guarantees.']) {
    assert.equal(problemIn(ok, words), null, ok);
  }
  for (const bad of ['Costs $500 to $900', 'about 900 dollars', 'Save 30% now', 'save 30 percent', 'See https://x.y', 'visit angi.com', 'Call 555-123-4567', 'mail a@b.co', 'We guarantee you will save']) {
    assert.ok(problemIn(bad, words), bad);
  }
});

const good = () => ({
  summary: 'Two windows need attention.',
  projects: [{ service: 'windows', title: 'Drafty windows', understood: 'Two are drafty.', costFactors: ['a', 'b'], savings: ['a', 'b'], questions: ['a', 'b', 'c'] }],
  nextSteps: ['a', 'b', 'c'],
});

test('a valid GPT report is kept, and ticked services it missed are added', () => {
  const r = checkReport(good(), project({ services: ['windows', 'gutters'] }));
  assert.equal(r.source, 'gpt');
  assert.deepEqual(r.sections.map(s => s.service), ['windows', 'gutters']);
});

test('a GPT report with any bad part is refused', () => {
  const p = project();
  const g = good();
  assert.throws(() => checkReport({ ...g, summary: 'It will cost $900.' }, p), /unsupported figure/);
  assert.throws(() => checkReport({ ...g, nextSteps: ['a', 'Go to example.com'] }, p), /link/);
  assert.throws(() => checkReport({ ...g, projects: [] }, p));
  assert.throws(() => checkReport({ ...g, projects: [{ ...g.projects[0], service: 'loans' }] }, p));
  assert.throws(() => checkReport({ ...g, projects: [{ ...g.projects[0], savings: [] }] }, p));
  assert.throws(() => checkReport(null, p));
});

test('the built-in report covers every service and passes the same checks', () => {
  for (const s of FINDER_SERVICES) {
    const r = fallbackReport(project({ services: [s.slug], scope: '', detail: '' }));
    const all = [r.summary, ...r.nextSteps, ...r.sections.flatMap(x => [x.title, x.understood, ...x.costFactors, ...x.savings, ...x.questions])];
    assert.ok(r.sections.length && all.every(Boolean), s.slug);
    for (const t of all) assert.equal(problemIn(t, ''), null, t);
  }
  assert.deepEqual(allServices(project({ services: ['other'], notes: 'chimney and gutters' })), ['chimney-repair', 'gutters']);
});

test('the email escapes visitor and GPT text, and has an unsubscribe link', () => {
  const r = fallbackReport(project());
  r.sections[0].title = '<img src=x onerror=1>';
  const m = reportEmail(r, 'tok');
  assert.ok(!m.html.includes('<img') && m.html.includes(esc(r.sections[0].title)));
  assert.ok(m.html.includes('/unsubscribe?t=tok') && m.text.includes('/unsubscribe?t=tok'));
});

test('webhook signatures', () => {
  const secret = 'whsec_' + Buffer.from('test-secret').toString('base64');
  const body = '{"type":"email.delivered"}';
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = 'v1,' + createHmac('sha256', 'test-secret').update(`id.${ts}.${body}`).digest('base64');
  const h = (s: string, t = ts) => new Headers({ 'svix-id': 'id', 'svix-timestamp': t, 'svix-signature': s });
  assert.ok(verifyWebhook(secret, h(`v1,AAAA ${sig}`), body));
  assert.ok(!verifyWebhook(secret, h(sig), body + ' '));
  assert.ok(!verifyWebhook(secret, h(sig, String(Number(ts) - 1000)), body));
  assert.ok(!verifyWebhook('', h(sig), body));
});
