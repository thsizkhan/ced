import { ObjectId } from 'mongodb';
import { CONTACT_EMAIL } from '../site';
import { config } from './config';
import { store, type EmailJob, type Subscriber } from './db';
import { reportEmail } from './email';
import { buildReport } from './gpt';

const MINUTE = 60_000;
/** Wait after each failed attempt: five attempts over about 11 hours. */
const RETRY_AFTER = [1, 10, 60, 600].map(m => m * MINUTE);
const LOCK_MS = 3 * MINUTE;
const ABANDONED_AFTER = 30 * MINUTE;

export async function queueReport(projectId: string, to: Pick<Subscriber, '_id' | 'email'>): Promise<ObjectId> {
  const { emails } = await store();
  const now = new Date();
  const _id = new ObjectId();
  await emails.insertOne({
    _id, projectId, subscriberId: to._id, to: to.email, status: 'queued', attempts: 0, nextAt: now, lockedUntil: new Date(0), createdAt: now,
  });
  return _id;
}

class PermanentError extends Error {}

async function send(job: EmailJob): Promise<string> {
  if (!config.resendKey) throw new Error('RESEND_API_KEY is not set');
  const { subject, html, text } = job.content!;
  const res = await fetch(`${config.resendBase}/emails`, {
    method: 'POST',
    signal: AbortSignal.timeout(20_000),
    headers: {
      Authorization: `Bearer ${config.resendKey}`,
      'Content-Type': 'application/json',
      // Resend drops a repeat with the same key, so a retry cannot send twice.
      'Idempotency-Key': `report-${job._id}`,
    },
    body: JSON.stringify({
      from: config.emailFrom, to: [job.to], reply_to: CONTACT_EMAIL, subject, html, text, tags: [{ name: 'type', value: 'report' }],
    }),
  });
  if (res.ok) return ((await res.json()) as { id: string }).id;
  const detail = `Resend ${res.status} ${(await res.text().catch(() => '')).slice(0, 200)}`;
  // Only a rejected address is final. Key, domain and quota problems can be fixed while the job waits.
  throw res.status === 422 && /`to`|recipient/i.test(detail) ? new PermanentError(detail) : new Error(detail);
}

/** Builds the report if needed and sends it. Safe to call twice: only one caller gets the job. */
export async function runEmailJob(id: ObjectId): Promise<void> {
  const { emails, projects, subscribers } = await store();
  const now = new Date();
  const job = await emails.findOneAndUpdate(
    { _id: id, status: 'queued', nextAt: { $lte: now }, lockedUntil: { $lte: now } },
    { $set: { lockedUntil: new Date(now.getTime() + LOCK_MS) }, $inc: { attempts: 1 } },
    { returnDocument: 'after' },
  );
  if (!job) return;

  try {
    const sub = await subscribers.findOne({ _id: job.subscriberId });
    if (!sub) throw new PermanentError('subscriber was deleted');
    if (!job.content) {
      const project = await projects.findOne({ _id: job.projectId });
      if (!project) throw new PermanentError('project was deleted');
      const report = project.report ?? (await buildReport(project));
      if (!project.report) await projects.updateOne({ _id: project._id }, { $set: { report } });
      job.content = reportEmail(report, sub.token);
      await emails.updateOne({ _id: id }, { $set: { content: job.content } });
    }
    // The visitor may have corrected the address while the report was being written.
    if (!(await emails.countDocuments({ _id: id, status: 'queued' }))) return;
    const providerId = await send(job);
    await emails.updateOne({ _id: id }, { $set: { status: 'sent', providerId, sentAt: new Date() }, $unset: { error: '' } });
  } catch (err) {
    const error = (err instanceof Error ? err.message : String(err)).slice(0, 300);
    const wait = err instanceof PermanentError ? undefined : RETRY_AFTER[job.attempts - 1];
    console.error('[finder] email attempt', job.attempts, wait === undefined ? 'gave up:' : 'will retry:', error);
    await emails.updateOne(
      { _id: id, status: 'queued' },
      { $set: { error, lockedUntil: new Date(0), ...(wait === undefined ? { status: 'failed' as const } : { nextAt: new Date(Date.now() + wait) }) } },
    );
  }
}

/** Runs from the scheduled job: due retries, then unfinished questionnaires. */
export async function runDue(): Promise<{ emails: number; abandoned: number }> {
  const { emails, projects } = await store();
  const now = new Date();
  const due = await emails
    .find({ status: 'queued', nextAt: { $lte: now }, lockedUntil: { $lte: now } }, { projection: { _id: 1 } })
    .sort({ nextAt: 1 })
    .limit(20)
    .toArray();
  for (let i = 0; i < due.length; i += 5) await Promise.all(due.slice(i, i + 5).map(d => runEmailJob(d._id)));

  const res = await projects.updateMany(
    { status: { $in: ['started', 'email_captured'] }, activeAt: { $lt: new Date(now.getTime() - ABANDONED_AFTER) } },
    { $set: { status: 'abandoned', abandonedAt: now } },
  );
  return { emails: due.length, abandoned: res.modifiedCount };
}
