'use client';

import { useState } from 'react';
import { CONTACT_EMAIL } from '@/lib/site';

// A button rather than an automatic action, because mail scanners open links on their own.
export default function UnsubscribeForm({ token }: { token: string }) {
  const [state, setState] = useState<'ask' | 'busy' | 'done' | 'error'>(token ? 'ask' : 'error');

  async function submit() {
    setState('busy');
    try {
      const res = await fetch(`/api/unsubscribe?t=${encodeURIComponent(token)}`, { method: 'POST' });
      setState(res.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') return <p className="lead" role="status">You’re unsubscribed from tips and offers. We’ll still email a project report if you ask for one.</p>;
  if (state === 'error') return <p className="lead" role="alert">We couldn’t complete that. Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we’ll remove you.</p>;
  return (
    <>
      <p className="lead">Stop home improvement tips and offers from TrueQuote Homes.</p>
      <button type="button" className="btn" onClick={submit} disabled={state === 'busy'}>Unsubscribe</button>
    </>
  );
}
