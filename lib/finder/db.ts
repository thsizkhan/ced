import { MongoClient, type Collection, type ObjectId } from 'mongodb';
import { config } from './config';
import type { Report } from './report';

export type Source = {
  /** Page and button that opened the Finder. */
  from?: string;
  cta?: string;
  landing?: string;
  referrer?: string;
  /** utm_*, sub1-5 and ad click IDs from the visit. */
  campaign?: Record<string, string>;
};

/** One record per questionnaire. `_id` is a random key known only to the visitor's browser. */
export type Project = {
  _id: string;
  status: 'started' | 'email_captured' | 'completed' | 'abandoned';
  /** Furthest screen reached (1-5). */
  step: number;
  services: string[];
  text: string;
  scope: string;
  detail: string;
  timeline: string;
  zip: string;
  state: string;
  notes: string;
  source: Source;
  subscriberId?: ObjectId;
  corrections: number;
  report?: Report;
  createdAt: Date;
  activeAt: Date;
  emailAt?: Date;
  completedAt?: Date;
  abandonedAt?: Date;
};

export type Consent = { type: 'report' | 'marketing'; text: string; at: Date; page: string; ip: string; userAgent: string; projectId: string };

export type Subscriber = {
  _id: ObjectId;
  email: string;
  marketing: 'none' | 'subscribed' | 'unsubscribed';
  consents: Consent[];
  /** Goes in unsubscribe links. */
  token: string;
  createdAt: Date;
  updatedAt: Date;
};

export type EmailJob = {
  _id: ObjectId;
  projectId: string;
  subscriberId: ObjectId;
  to: string;
  status: 'queued' | 'sent' | 'failed' | 'cancelled';
  attempts: number;
  nextAt: Date;
  lockedUntil: Date;
  content?: { subject: string; html: string; text: string };
  providerId?: string;
  error?: string;
  delivery?: 'delivered' | 'delayed' | 'bounced' | 'complained' | 'failed';
  createdAt: Date;
  sentAt?: Date;
};

/** Counters for request limits and daily GPT spend. Rows expire on their own. */
export type Limit = { _id: string; n: number; expiresAt: Date };

type Store = {
  projects: Collection<Project>;
  subscribers: Collection<Subscriber>;
  emails: Collection<EmailJob>;
  limits: Collection<Limit>;
};

const cache = globalThis as unknown as { finderStore?: Promise<Store> };

async function open(): Promise<Store> {
  if (!config.mongoUri) throw new Error('MONGODB_URI is not set');
  const client = await new MongoClient(config.mongoUri, { serverSelectionTimeoutMS: 6000, maxPoolSize: 10 }).connect();
  const db = client.db(config.mongoDb);
  const s: Store = {
    projects: db.collection('projects'),
    subscribers: db.collection('subscribers'),
    emails: db.collection('emails'),
    limits: db.collection('limits'),
  };
  await Promise.all([
    s.subscribers.createIndex({ email: 1 }, { unique: true }),
    s.subscribers.createIndex({ token: 1 }, { unique: true }),
    s.projects.createIndex({ status: 1, activeAt: 1 }),
    s.projects.createIndex({ subscriberId: 1 }),
    s.projects.createIndex({ 'source.from': 1, createdAt: -1 }),
    s.emails.createIndex({ status: 1, nextAt: 1 }),
    s.emails.createIndex({ projectId: 1, createdAt: -1 }),
    s.emails.createIndex({ providerId: 1 }, { sparse: true }),
    s.limits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
  return s;
}

export function store(): Promise<Store> {
  cache.finderStore ??= open().catch(err => {
    cache.finderStore = undefined;
    throw err;
  });
  return cache.finderStore;
}
