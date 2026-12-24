import { createHash } from 'node:crypto';
import { store } from './db';

/** Adds `amount` to a counter unless that would pass `max`. Returns whether it fitted. */
export async function take(key: string, max: number, windowMs: number, amount = 1): Promise<boolean> {
  if (amount > max) return false;
  const { limits } = await store();
  const slot = Math.floor(Date.now() / windowMs);
  const _id = `${key}:${slot}`;
  const add = () =>
    limits.updateOne(
      { _id, n: { $lte: max - amount } },
      { $inc: { n: amount }, $setOnInsert: { expiresAt: new Date((slot + 2) * windowMs) } },
      { upsert: true },
    );
  try {
    await add();
    return true;
  } catch (err) {
    if ((err as { code?: number }).code !== 11000) throw err;
  }
  // Either the counter is full, or another request created it at the same moment.
  const res = await limits.updateOne({ _id, n: { $lte: max - amount } }, { $inc: { n: amount } });
  return res.modifiedCount === 1;
}

/** Corrects a counter after the real amount is known. */
export async function adjust(key: string, windowMs: number, amount: number): Promise<void> {
  const { limits } = await store();
  await limits.updateOne({ _id: `${key}:${Math.floor(Date.now() / windowMs)}` }, { $inc: { n: amount } });
}

export const hash = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 24);
