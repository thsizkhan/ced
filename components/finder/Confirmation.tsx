'use client';

import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { call, type Status } from './api';

type Props = {
  projectKey: string;
  email: string;
  projects: string[];
  warn: boolean;
  demo: boolean;
  heading: RefObject<HTMLHeadingElement | null>;
  onEmail: (email: string) => void;
  onStartOver: () => void;
};

const POLL_MS = 2500;
const POLL_FOR_MS = 150_000;

export default function Confirmation({ projectKey, email, projects, warn, demo, heading, onEmail, onStartOver }: Props) {
  const [status, setStatus] = useState<Status>(demo ? 'demo' : 'preparing');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(email);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // "Check your inbox" appears only once the email service has accepted the report.
  useEffect(() => {
    if (status !== 'preparing') return;
    let stop = false;
    const until = Date.now() + POLL_FOR_MS;
    let timer = setTimeout(poll, POLL_MS);
    async function poll() {
      const res = await call({ key: projectKey, action: 'status' });
      if (stop) return;
      if (res.ok && (res.status === 'sent' || res.status === 'failed')) return setStatus(res.status);
      if (Date.now() < until) timer = setTimeout(poll, POLL_MS);
    }
    return () => { stop = true; clearTimeout(timer); };
  }, [status, projectKey, email]);

  async function changeEmail(e: FormEvent) {
    e.preventDefault();
    const next = draft.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)) return setError('Enter a valid email address.');
    setBusy(true);
    const res = await call({ key: projectKey, action: 'correct', email: next });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setError('');
    setEditing(false);
    if (res.status === 'unchanged') return;
    onEmail(next);
    setStatus(res.status ?? 'preparing');
  }

  const about = projects.filter(p => p !== 'Other').join(', ');
  const forWhat = about ? ` for ${about}` : '';

  return (
    <div className="screen">
      <div className="success">
        <div className="success-icon">
          <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="5" y="15" width="43" height="33" rx="5" /><path d="m6 19 20 15 21-15" />
            <circle cx="48" cy="43" r="12" fill="#e7f4ed" stroke="#006b5b" /><path d="m43 43 3.5 3.5 6.5-7" />
          </svg>
        </div>
        <div role="status" style={{ display: 'contents' }}>
          <div className="success-kicker">{status === 'failed' ? 'One more thing' : 'You’re all set'}</div>
          {status === 'sent' && (
            <>
              <h2 ref={heading} tabIndex={-1}>Check your inbox.</h2>
              <p className="sub">Your personalized report{forWhat} is on its way, with cost-saving guidance and questions to ask before you spend.</p>
            </>
          )}
          {(status === 'preparing' || status === 'demo') && (
            <>
              <h2 ref={heading} tabIndex={-1}>We’re preparing your report.</h2>
              <p className="sub">We’ll email your personalized report{forWhat} as soon as it’s ready. You can close this page.</p>
            </>
          )}
          {status === 'failed' && (
            <>
              <h2 ref={heading} tabIndex={-1}>We couldn’t deliver your report.</h2>
              <p className="sub">Your answers are saved. Please check your email address, and we’ll send it again.</p>
            </>
          )}
        </div>

        {editing ? (
          <form onSubmit={changeEmail} noValidate style={{ width: '100%', textAlign: 'left' }}>
            <label className="field" htmlFor="new-email">Email address</label>
            <input id="new-email" type="email" autoComplete="email" maxLength={254} autoFocus value={draft} onChange={e => { setDraft(e.target.value); setError(''); }} />
            <div className="error" role="alert" style={{ marginTop: 7 }}>{error}</div>
            <button type="submit" className="primary" disabled={busy}>{busy ? 'One moment…' : 'Send it here'}</button>
            <button type="button" className="secondary" onClick={() => { setEditing(false); setError(''); }}>Cancel</button>
          </form>
        ) : (
          <>
            <div className="email-display"><small>Delivery address</small>{email}</div>
            <button type="button" className="edit" onClick={() => { setDraft(email); setEditing(true); }}>Edit email address</button>
          </>
        )}

        {status === 'sent' && <p className="inbox-help">Can’t find your report? Check your spam or promotions folder.</p>}
        {warn && (
          <div className="warning">
            If there is an immediate safety hazard, move to a safe location and contact emergency services or an appropriate emergency
            professional. Do not wait for an email.
          </div>
        )}
        <div className="actions">
          <button type="button" className="secondary" onClick={onStartOver}>Start another project</button>
          {status === 'demo' && <div className="demo-notice">Design preview only. Nothing was saved or emailed.</div>}
        </div>
      </div>
    </div>
  );
}
