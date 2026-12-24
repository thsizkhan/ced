import { randomBytes } from 'node:crypto';
import { MongoServerError, type ObjectId } from 'mongodb';
import { after, NextResponse } from 'next/server';
import { config } from '@/lib/finder/config';
import { MARKETING_TEXT, REPORT_TEXT } from '@/lib/finder/copy';
import { store, type Consent, type Project } from '@/lib/finder/db';
import { queueReport, runEmailJob } from '@/lib/finder/deliver';
import { clean, isKey, parseAnswers, parseEmail, parseSource } from '@/lib/finder/input';
import { hash, take } from '@/lib/finder/limits';
import { stateFromZip } from '@/lib/finder/zip';

export const maxDuration = 120;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const MAX_BODY = 12_000;

type Visitor = { ip: string; userAgent: string };
type Body = Record<string, unknown>;

const ok = (data: object = {}) => NextResponse.json({ ok: true, ...data });
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
const BUSY = 'Too many requests. Please wait a few minutes and try again.';
const duplicate = (err: unknown) => err instanceof MongoServerError && err.code === 11000;

export async function POST(request: Request) {
  // Only our own pages may call this.
  const origin = request.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) return fail('Not allowed.', 403);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail('That is too long.', 413);
  let body: Body;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail('Invalid request.');
  }
  if (!body || typeof body !== 'object' || !isKey(body.key)) return fail('Invalid request.');
  if (config.demo) return ok({ status: 'demo' });
  // Hidden field that only bots fill in.
  if (body.website) return ok({ status: 'preparing' });

  const visitor = {
    ip: request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown',
    userAgent: clean(request.headers.get('user-agent'), 300),
  };

  try {
    switch (body.action) {
      case 'save': return await save(body.key, body, visitor);
      case 'email': return await captureEmail(body.key, body, visitor);
      case 'finish': return await finish(body.key, body, visitor);
      case 'status': return await status(body.key, visitor);
      case 'correct': return await correct(body.key, body, visitor);
      default: return fail('Invalid request.');
    }
  } catch (err) {
    console.error('[finder]', body.action, err instanceof Error ? err.message : err);
    return fail('We couldn’t save that. Please try again.', 503);
  }
}

/** Creates or updates the questionnaire. Returns false if it was already finished. */
async function saveProject(key: string, body: Body, step: number, extra: Partial<Project> = {}): Promise<boolean> {
  const { projects } = await store();
  const now = new Date();
  try {
    await projects.updateOne(
      { _id: key, completedAt: { $exists: false } },
      {
        $set: { ...parseAnswers(body.answers), ...extra, activeAt: now },
        $max: { step },
        $setOnInsert: {
          ...(extra.status ? {} : { status: 'started' as const }),
          source: parseSource(body.source),
          zip: '',
          state: '',
          notes: '',
          corrections: 0,
          createdAt: now,
        },
      },
      { upsert: true },
    );
  } catch (err) {
    if (duplicate(err)) return false;
    throw err;
  }
  // Someone who comes back after being marked abandoned is active again.
  await projects.updateOne({ _id: key, status: 'abandoned' }, [
    { $set: { status: { $cond: [{ $ifNull: ['$subscriberId', false] }, 'email_captured', 'started'] } } },
    { $unset: 'abandonedAt' },
  ]);
  return true;
}

async function save(key: string, body: Body, v: Visitor) {
  if (!(await take(`save:${hash(v.ip)}`, 120, 10 * MINUTE))) return fail(BUSY, 429);
  await saveProject(key, body, body.step === 2 ? 2 : 1);
  return ok();
}

function consentsFor(key: string, marketing: boolean, v: Visitor): Consent[] {
  const base = { at: new Date(), page: '/finder', projectId: key, ...v };
  const report: Consent = { ...base, type: 'report', text: REPORT_TEXT };
  return marketing ? [report, { ...base, type: 'marketing', text: MARKETING_TEXT }] : [report];
}

/** One subscriber per address. An unticked box never changes an existing subscription. */
async function upsertSubscriber(email: string, key: string, marketing: boolean, v: Visitor): Promise<ObjectId> {
  const { subscribers } = await store();
  const now = new Date();
  const write = () =>
    subscribers.findOneAndUpdate(
      { email },
      {
        $push: { consents: { $each: consentsFor(key, marketing, v), $slice: -100 } },
        $set: { updatedAt: now, ...(marketing ? { marketing: 'subscribed' as const } : {}) },
        $setOnInsert: {
          createdAt: now,
          token: randomBytes(24).toString('base64url'),
          ...(marketing ? {} : { marketing: 'none' as const }),
        },
      },
      { upsert: true, returnDocument: 'after', projection: { _id: 1 } },
    );
  const doc = await write().catch(err => {
    if (duplicate(err)) return write(); // two requests created it at once
    throw err;
  });
  return doc!._id;
}

/** Removes marketing consent this questionnaire gave to an address the visitor then changed or unticked. */
async function withdrawMarketing(id: ObjectId, key: string) {
  const { subscribers } = await store();
  const sub = await subscribers.findOne({ _id: id });
  if (!sub?.consents.some(c => c.type === 'marketing' && c.projectId === key)) return;
  const elsewhere = sub.consents.some(c => c.type === 'marketing' && c.projectId !== key);
  await subscribers.updateOne(
    { _id: id },
    {
      $pull: { consents: { type: 'marketing', projectId: key } },
      ...(sub.marketing === 'subscribed' && !elsewhere ? { $set: { marketing: 'none' as const, updatedAt: new Date() } } : {}),
    },
  );
}

async function captureEmail(key: string, body: Body, v: Visitor) {
  const email = parseEmail(body.email);
  if (!email) return fail('Enter a valid email address.');
  const answers = parseAnswers(body.answers);
  if (!answers.services.length || !answers.timeline) return fail('Choose a timeline.');
  if (!(await take(`email:${hash(v.ip)}`, 15, 60 * MINUTE))) return fail(BUSY, 429);

  const { projects } = await store();
  const before = await projects.findOne({ _id: key }, { projection: { subscriberId: 1, completedAt: 1 } });
  if (before?.completedAt) return fail('This report was already requested.', 409);

  const marketing = body.marketing === true;
  const subscriberId = await upsertSubscriber(email, key, marketing, v);
  // The visitor went back and changed the address or unticked the box.
  if (before?.subscriberId && !(marketing && before.subscriberId.equals(subscriberId))) await withdrawMarketing(before.subscriberId, key);
  const saved = await saveProject(key, body, 3, { status: 'email_captured', subscriberId, emailAt: new Date() });
  return saved ? ok() : fail('This report was already requested.', 409);
}

async function finish(key: string, body: Body, v: Visitor) {
  const zip = clean(body.zip, 5);
  if (!/^\d{5}$/.test(zip)) return fail('Enter a 5-digit ZIP code.');
  const { projects, subscribers } = await store();
  const project = await projects.findOne({ _id: key });
  const sub = project?.subscriberId && (await subscribers.findOne({ _id: project.subscriberId }));
  if (!project || !sub) return fail('Please enter your email address first.', 409);
  if (project.completedAt) return ok({ status: 'preparing' }); // double tap

  const allowed =
    (await take(`finish:${hash(v.ip)}`, 10, 60 * MINUTE)) &&
    (await take(`to:${hash(sub.email)}`, 5, DAY)) &&
    (await take('reports', config.dailyReports, DAY));
  if (!allowed) return fail('You’ve reached the limit for new reports. Your details are saved; please try again later.', 429);

  const now = new Date();
  const res = await projects.updateOne(
    { _id: key, completedAt: { $exists: false } },
    {
      $set: { zip, state: stateFromZip(zip), notes: clean(body.notes, 1800), status: 'completed', step: 5, completedAt: now, activeAt: now },
      $unset: { abandonedAt: '' },
    },
  );
  if (res.modifiedCount) {
    const id = await queueReport(key, sub);
    after(() => runEmailJob(id));
  }
  return ok({ status: 'preparing' });
}

async function status(key: string, v: Visitor) {
  if (!(await take(`status:${hash(v.ip)}`, 400, 10 * MINUTE))) return fail(BUSY, 429);
  const { emails } = await store();
  const job = await emails.findOne({ projectId: key }, { sort: { createdAt: -1, _id: -1 } });
  if (job && (job.status === 'failed' || job.delivery === 'bounced' || job.delivery === 'failed')) return ok({ status: 'failed' });
  return ok({ status: job?.status === 'sent' ? 'sent' : 'preparing' });
}

async function correct(key: string, body: Body, v: Visitor) {
  const email = parseEmail(body.email);
  if (!email) return fail('Enter a valid email address.');
  const { projects, subscribers, emails } = await store();
  const project = await projects.findOne({ _id: key });
  const old = project?.subscriberId && (await subscribers.findOne({ _id: project.subscriberId }));
  if (!project?.completedAt || !old) return fail('Invalid request.');
  if (old.email === email) return ok({ status: 'unchanged' });

  if (!(await take(`email:${hash(v.ip)}`, 15, 60 * MINUTE)) || !(await take(`to:${hash(email)}`, 5, DAY))) return fail(BUSY, 429);
  const claimed = await projects.updateOne({ _id: key, corrections: { $lt: 3 } }, { $inc: { corrections: 1 } });
  if (!claimed.modifiedCount) return fail('The address can’t be changed again. Please start another project.', 429);

  const marketing = old.consents.some(c => c.type === 'marketing' && c.projectId === key);
  const subscriberId = await upsertSubscriber(email, key, marketing, v);
  await withdrawMarketing(old._id, key);
  await projects.updateOne({ _id: key }, { $set: { subscriberId } });
  await emails.updateMany({ projectId: key, status: 'queued' }, { $set: { status: 'cancelled' } });
  const id = await queueReport(key, { _id: subscriberId, email });
  after(() => runEmailJob(id));
  return ok({ status: 'preparing' });
}
