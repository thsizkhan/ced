// Runs the built site against a real MongoDB with stand-ins for OpenAI and Resend.
//   npm run build && TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm run test:e2e
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { after, before, beforeEach, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { MongoClient, type Db } from 'mongodb';

const URI = process.env.TEST_MONGODB_URI;
if (!URI) throw new Error('Set TEST_MONGODB_URI to a throwaway MongoDB server.');
const DB = `finder_test_${Date.now()}`;
const PORT = 4311;
const FAKE = 4312;
const SITE = `http://localhost:${PORT}`;
const SECRET = Buffer.from('hook').toString('base64');

type Mail = { to: string[]; subject: string; html: string; text: string; idem: string };
let mails: Mail[] = [];
let gptCalls: { model: string; input: string }[] = [];
let gpt: 'good' | 'price' | 'down' = 'good';
let resend: 'ok' | 'down' | 'badto' = 'ok';
let client: MongoClient;
let db: Db;
let child: ReturnType<typeof spawn>;
let ipCounter = 1;

const report = (summary: string) => ({
  summary,
  projects: [
    { service: 'windows', title: 'Drafty windows', understood: 'Two windows let in air.', costFactors: ['Size', 'Glass'], savings: ['Repair first', 'Keep frames'], questions: ['Insert or full-frame?', 'What is included?', 'Who hauls away?'] },
    { service: 'doors', title: 'New back door', understood: 'You also need a door.', costFactors: ['Size', 'Frame'], savings: ['Combine visits', 'Keep the frame'], questions: ['Is trim included?', 'Is hardware included?', 'What is the warranty?'] },
  ],
  nextSteps: ['Measure', 'Get three quotes', 'Compare'],
});

const fake = createServer(async (req, res) => {
  let raw = '';
  for await (const c of req) raw += c;
  const body = JSON.parse(raw);
  const send = (code: number, data: unknown) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(data)); };
  if (req.url === '/v1/responses') {
    gptCalls.push(body);
    if (gpt === 'down') return send(500, { error: 'down' });
    const r = report(gpt === 'price' ? 'This will cost $1,234.' : 'Two windows and a door need attention.');
    return send(200, { status: 'completed', usage: { input_tokens: 1000, output_tokens: 1000 }, output: [{ type: 'reasoning' }, { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(r) }] }] });
  }
  if (resend === 'down') return send(500, { message: 'down' });
  if (resend === 'badto') return send(422, { message: 'Invalid `to` field.' });
  mails.push({ ...body, idem: req.headers['idempotency-key'] as string });
  return send(200, { id: `re_${mails.length}` });
});

const api = async (body: object, ip = `10.0.0.${ipCounter}`, headers: Record<string, string> = {}) => {
  const res = await fetch(`${SITE}/api/finder`, { method: 'POST', headers: { 'content-type': 'application/json', origin: SITE, 'x-real-ip': ip, ...headers }, body: JSON.stringify(body) });
  return { code: res.status, ...(await res.json()) } as { code: number; ok: boolean; error?: string; status?: string };
};
const cron = () => fetch(`${SITE}/api/cron/finder`, { headers: { authorization: 'Bearer cron' } }).then(r => r.json());
const until = async (f: () => Promise<boolean> | boolean, ms = 8000) => {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(60)) if (await f()) return;
  throw new Error('timed out waiting');
};
const answers = { services: ['windows'], text: 'drafty', scope: 'Repair windows', detail: '1–2', timeline: 'Within 3 months' };
const jobs = (key: string) => db.collection('emails').find({ projectId: key }).sort({ _id: 1 }).toArray();
const find = (key: string) => db.collection<{ _id: string; [k: string]: any }>('projects').findOne({ _id: key });
const sub = (email: string) => db.collection('subscribers').findOne({ email });

async function complete(email: string, extra: object = {}, key = randomUUID() as string) {
  assert.equal((await api({ key, action: 'email', answers, email, marketing: true, source: { from: 'standard-window-sizes', cta: 'mid' }, ...extra })).ok, true);
  assert.equal((await api({ key, action: 'finish', zip: '73120', notes: 'budget $6,000 and a new back door. me@x.com 555-123-4567' })).ok, true);
  return key;
}

before(async () => {
  client = await new MongoClient(URI).connect();
  db = client.db(DB);
  await new Promise<void>(r => fake.listen(FAKE, r));
  child = spawn('node_modules/.bin/next', ['start', '-p', String(PORT)], {
    stdio: ['ignore', 'ignore', 'inherit'],
    env: { ...process.env, MONGODB_URI: URI, MONGODB_DB: DB, OPENAI_API_KEY: 'x', OPENAI_BASE_URL: `http://localhost:${FAKE}/v1`, RESEND_API_KEY: 'x', RESEND_BASE_URL: `http://localhost:${FAKE}`, RESEND_WEBHOOK_SECRET: `whsec_${SECRET}`, CRON_SECRET: 'cron', GPT_DAILY_LIMIT_USD: '5' },
  });
  await until(() => fetch(SITE).then(r => r.ok, () => false), 20_000);
});
after(async () => {
  child?.kill();
  fake.close();
  await db?.dropDatabase();
  await client?.close();
});
beforeEach(() => { mails = []; gptCalls = []; gpt = 'good'; resend = 'ok'; ipCounter++; });

test('full journey: saved at each step, one GPT call, one email, delivery recorded', async () => {
  const key = randomUUID();
  await api({ key, action: 'save', answers: { services: ['windows'] }, step: 1, source: { from: 'standard-window-sizes', cta: 'mid', campaign: { utm_source: 'google' } } });
  let p = (await find(key))!;
  assert.equal(p.status, 'started');
  assert.deepEqual(p.source, { from: 'standard-window-sizes', cta: 'mid', campaign: { utm_source: 'google' } });

  await complete('jo@example.com', {}, key);
  await until(async () => (await api({ key, action: 'status' })).status === 'sent');
  p = (await find(key))!;
  assert.equal(p.status, 'completed');
  assert.equal(p.state, 'OK');
  assert.equal(p.report.source, 'gpt');
  assert.equal(p.source.from, 'standard-window-sizes');
  assert.equal(gptCalls.length, 1);
  assert.ok(!/me@x\.com|555-123|jo@example|73120/.test(gptCalls[0].input), 'no contact details or ZIP go to GPT');
  assert.equal(mails.length, 1);
  assert.deepEqual(mails[0].to, ['jo@example.com']);
  assert.match(mails[0].subject, /Drafty windows \+ 1 more/);

  const s = (await sub('jo@example.com'))!;
  assert.equal(s.marketing, 'subscribed');
  assert.deepEqual(s.consents.map((c: { type: string }) => c.type), ['report', 'marketing']);
  assert.equal(s.consents[1].text, 'Also send me home improvement tips and offers. Unsubscribe anytime.');
  assert.ok(s.consents[1].at instanceof Date && Date.now() - s.consents[1].at.getTime() < 60_000);

  const body = JSON.stringify({ type: 'email.delivered', data: { email_id: 're_1' } });
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = createHmac('sha256', 'hook').update(`m1.${ts}.${body}`).digest('base64');
  const hook = (signature: string) => fetch(`${SITE}/api/webhooks/resend`, { method: 'POST', body, headers: { 'svix-id': 'm1', 'svix-timestamp': ts, 'svix-signature': signature } });
  assert.equal((await hook('v1,AAAA')).status, 401);
  assert.equal((await hook(`v1,${sig}`)).status, 200);
  assert.equal((await jobs(key))[0].delivery, 'delivered');
});

test('leaving after the email keeps everything and is marked abandoned; coming back reactivates it', async () => {
  const key = randomUUID();
  await api({ key, action: 'email', answers, email: 'left@example.com', marketing: true });
  await db.collection<{ _id: string }>('projects').updateOne({ _id: key }, { $set: { activeAt: new Date(Date.now() - 31 * 60_000) } });
  assert.equal((await cron()).abandoned, 1);
  let p = (await find(key))!;
  assert.equal(p.status, 'abandoned');
  assert.equal(p.scope, 'Repair windows');
  assert.equal((await sub('left@example.com'))!.marketing, 'subscribed');
  assert.equal(mails.length, 0);
  await api({ key, action: 'save', answers, step: 2 });
  p = (await find(key))!;
  assert.equal(p.status, 'email_captured');
  assert.equal(p.abandonedAt, undefined);
});

test('without the ticked box the server refuses the email and stores nothing', async () => {
  for (const marketing of [undefined, false, 'true', 1]) {
    const key = randomUUID();
    const res = await api({ key, action: 'email', answers, email: 'nobox@example.com', marketing });
    assert.equal(res.code, 400);
    assert.match(res.error!, /Tick the box/);
    assert.equal(await find(key), null);
    assert.equal((await api({ key, action: 'finish', zip: '73120' })).ok, false);
  }
  assert.equal(await sub('nobox@example.com'), null);
});

test('one subscriber, several projects', async () => {
  const a = await complete('two@example.com');
  const b = await complete('Two@Example.com');
  assert.equal(await db.collection('subscribers').countDocuments({ email: 'two@example.com' }), 1);
  assert.ok((await find(a))!.subscriberId.equals((await find(b))!.subscriberId));
  assert.equal((await sub('two@example.com'))!.marketing, 'subscribed');
  await until(() => mails.length === 2);
});

test('GPT down, or writing a price: the built-in report is sent', async () => {
  for (const mode of ['down', 'price'] as const) {
    gpt = mode; mails = []; gptCalls = [];
    const key = await complete(`${mode}@example.com`);
    await until(() => mails.length === 1);
    assert.equal(gptCalls.length, 2);
    assert.equal((await find(key))!.report.source, 'fallback');
    assert.ok(!mails[0].html.includes('$1,234'));
    assert.match(mails[0].text, /DOORS/);
  }
});

test('over the daily GPT limit: no call is made and a report still goes out', async () => {
  const day = 86_400_000;
  const id = `gpt-usd:${Math.floor(Date.now() / day)}`;
  const limits = db.collection<{ _id: string; n: number }>('limits');
  const spent = (await limits.findOne({ _id: id }))!.n;
  assert.ok(spent > 0 && spent < 0.2, `spend is tracked (${spent})`);
  await limits.updateOne({ _id: id }, { $set: { n: 4.99 } });
  await complete('limit@example.com');
  await until(() => mails.length === 1);
  assert.equal(gptCalls.length, 0);
  await limits.updateOne({ _id: id }, { $set: { n: spent } });
});

test('email service down: retried later with the same content and key, never claimed as sent', async () => {
  resend = 'down';
  const key = await complete('retry@example.com');
  await until(async () => (await jobs(key))[0]?.error !== undefined);
  assert.equal((await api({ key, action: 'status' })).status, 'preparing');
  const [job] = await jobs(key);
  assert.equal(job.status, 'queued');
  assert.ok(job.nextAt > new Date());
  resend = 'ok';
  await cron();
  assert.equal(mails.length, 0, 'waits for its next attempt');
  await db.collection('emails').updateOne({ _id: job._id }, { $set: { nextAt: new Date(0) } });
  await Promise.all([cron(), cron(), cron()]);
  await until(async () => (await jobs(key))[0].status === 'sent');
  assert.equal(mails.length, 1, 'parallel runs send once');
  assert.equal(mails[0].idem, `report-${job._id}`);
  assert.equal(gptCalls.length, 1, 'the report is not written twice');
});

test('a refused address fails, and correcting it sends the report and moves the consent', async () => {
  resend = 'badto';
  const key = await complete('typo@example.con');
  await until(async () => (await api({ key, action: 'status' })).status === 'failed');
  resend = 'ok';
  assert.equal((await api({ key, action: 'correct', email: 'nope' })).ok, false);
  assert.equal((await api({ key, action: 'correct', email: 'right@example.com' })).ok, true);
  await until(async () => (await api({ key, action: 'status' })).status === 'sent');
  assert.deepEqual(mails.map(m => m.to[0]), ['right@example.com']);
  assert.equal((await sub('typo@example.con'))!.marketing, 'none');
  assert.equal((await sub('right@example.com'))!.marketing, 'subscribed');
  for (const n of [2, 3]) assert.equal((await api({ key, action: 'correct', email: `r${n}@example.com` })).ok, true);
  assert.equal((await api({ key, action: 'correct', email: 'r4@example.com' })).code, 429);
});

test('double tap on the last button sends one report', async () => {
  const key = randomUUID();
  await api({ key, action: 'email', answers, email: 'tap@example.com', marketing: true });
  await Promise.all([1, 2, 3].map(() => api({ key, action: 'finish', zip: '10001', notes: '' })));
  await until(() => mails.length > 0);
  await sleep(300);
  assert.equal((await jobs(key)).length, 1);
  assert.equal(mails.length, 1);
  await api({ key, action: 'save', answers: { ...answers, scope: 'Replace windows' }, step: 1 });
  assert.equal((await find(key))!.scope, 'Repair windows', 'finished answers do not change');
});

test('unsubscribe works by link and one-click, and rejects unknown tokens', async () => {
  await complete('bye@example.com');
  await until(() => mails.length === 1);
  const token = mails[0].text.match(/unsubscribe\?t=([\w-]+)/)![1];
  assert.equal((await fetch(`${SITE}/unsubscribe?t=${token}`)).status, 200);
  assert.equal((await sub('bye@example.com'))!.marketing, 'subscribed', 'opening the page changes nothing');
  assert.equal((await fetch(`${SITE}/api/unsubscribe?t=${token}`, { method: 'POST' })).status, 200);
  assert.equal((await sub('bye@example.com'))!.marketing, 'unsubscribed');
  assert.equal((await fetch(`${SITE}/api/unsubscribe?t=${'x'.repeat(32)}`, { method: 'POST' })).status, 404);
});

test('abuse controls', async () => {
  const key = randomUUID();
  assert.equal((await api({ key, action: 'save', answers }, '1.1.1.1', { origin: 'https://evil.example' })).code, 403);
  assert.equal((await api({ key: 'x', action: 'save' })).code, 400);
  assert.equal((await api({ key, action: 'save', answers: { text: 'x'.repeat(13_000) } })).code, 413);
  assert.equal((await api({ key, action: 'finish', zip: '10001' })).code, 409);
  assert.equal((await api({ key, action: 'email', answers, email: 'bot@example.com', marketing: true, website: 'x' })).ok, true);
  assert.equal(await sub('bot@example.com'), null, 'the bot trap stores nothing');
  assert.equal((await api({ key, action: 'email', answers, email: { $ne: 1 }, marketing: true })).code, 400);
  const codes: number[] = [];
  for (let i = 0; i < 17; i++) codes.push((await api({ key: randomUUID(), action: 'email', answers, email: `m${i}@example.com`, marketing: true }, '9.9.9.9')).code);
  assert.deepEqual([codes.filter(c => c === 200).length, codes.at(-1)], [15, 429]);
  assert.equal((await fetch(`${SITE}/api/cron/finder`)).status, 401);
});

test('pages: article entry, unknown values, canonical', async () => {
  const html = await (await fetch(`${SITE}/finder?service=windows,gutters&from=a&cta=mid`)).text();
  assert.match(html, /How many windows\?/);
  assert.match(html, /<link rel="canonical" href="https:\/\/truequotehomes\.com\/finder"\/>/);
  assert.match(await (await fetch(`${SITE}/finder?service=nope`)).text(), /What would you like to improve\?/);
  for (const p of ['/', '/roofing', '/privacy', '/sitemap.xml', '/robots.txt']) assert.equal((await fetch(SITE + p)).status, 200, p);
  for (const p of ['/roofing/dallas', '/cost-calculators', '/locations']) assert.equal((await fetch(SITE + p)).status, 404, p);
});
