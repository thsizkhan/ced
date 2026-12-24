'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { MARKETING_ERROR, MARKETING_TEXT } from '@/lib/finder/copy';
import type { Answers } from '@/lib/finder/input';
import { HAZARD, MORE, POPULAR, TIMELINES, detectServices, finderService, prefillAnswers, questionsFor } from '@/lib/finder/services';
import { call, newKey, readLanding } from './api';
import Confirmation from './Confirmation';

type Props = { services: string[]; from: string; cta: string };

const blank: Answers = { services: [], text: '', scope: '', detail: '', timeline: '' };
const nameOf = (slug: string) => finderService(slug)?.name ?? 'Other';

export default function Finder({ services: preset, from, cta }: Props) {
  // Visitors from an article start on screen 2 with their service chosen.
  const [entry, setEntry] = useState(preset.length > 0);
  const [step, setStep] = useState(preset.length ? 2 : 1);
  const [a, setA] = useState<Answers>({ ...blank, services: preset });
  /** Services came from the visitor's text, not from tapping tiles. */
  const [guessed, setGuessed] = useState(false);
  const [email, setEmail] = useState('');
  const [marketing, setMarketing] = useState(false);
  const [zip, setZip] = useState('');
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState('');
  const [more, setMore] = useState(preset.some(s => MORE.some(m => m.slug === s)));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [hazard, setHazard] = useState(false);
  const [demo, setDemo] = useState(false);
  const key = useRef('');
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // After a screen change, start at its top and let screen readers announce it.
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [step, hazard]);

  const main = a.services[0] ?? '';
  const questions = questionsFor(main);

  function go(to: number) {
    moved.current = true;
    setError('');
    setStep(to);
  }

  function base() {
    key.current ||= newKey();
    return { key: key.current, source: { ...readLanding(), from, cta }, website };
  }

  function save(answers: Answers, at: number) {
    void call({ ...base(), action: 'save', answers, step: at });
  }

  function choose(slug: string) {
    // Tapping a tile replaces a guess made from the text.
    const current = guessed ? [] : a.services;
    const services = current.includes(slug) ? current.filter(s => s !== slug) : [...current, slug];
    const next = { ...a, services, ...(services[0] !== main ? { scope: '', detail: '' } : {}) };
    // The first tap creates the record, so people who leave early are counted.
    if (!key.current) save(next, 1);
    setA(next);
    setGuessed(false);
    setError('');
  }

  function answer(field: 'scope' | 'detail' | 'timeline', value: string) {
    const next = { ...a, [field]: value };
    if (!key.current) save(next, step);
    setA(next);
    setError('');
  }

  function startOver() {
    key.current = '';
    setEntry(false);
    setA(blank);
    setGuessed(false);
    setMarketing(false);
    setNotes('');
    setMore(false);
    setHazard(false);
    go(1);
  }

  function back() {
    if (step === 2) setEntry(false);
    go(step - 1);
  }

  async function next(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError('');

    if (step === 1) {
      const text = a.text.trim();
      if (!text && (!a.services.length || guessed)) return setError('Choose a service or describe your project.');
      if (HAZARD.test(text)) {
        moved.current = true;
        return setHazard(true);
      }
      let services = a.services;
      if (!services.length || guessed) {
        const found = detectServices(text);
        services = found.length ? found : ['other'];
        setGuessed(true);
      }
      const same = services[0] === main;
      const known = prefillAnswers(services[0], text);
      const answers = { ...a, text, services, scope: (same && a.scope) || known.scope || '', detail: (same && a.detail) || known.detail || '' };
      setA(answers);
      save(answers, 1);
      return go(2);
    }

    if (step === 2) {
      if (!a.scope || !a.detail) return setError('Select both answers to continue.');
      save(a, 2);
      return go(3);
    }

    if (step === 3) {
      if (!a.timeline) return setError('Choose a timeline.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a valid email address.');
      if (!marketing) return setError(MARKETING_ERROR);
      setBusy(true);
      const res = await call({ ...base(), action: 'email', answers: a, email: email.trim(), marketing });
      setBusy(false);
      return res.ok ? go(4) : setError(res.error);
    }

    if (!/^\d{5}$/.test(zip)) return setError('Enter a 5-digit ZIP code.');
    setBusy(true);
    const res = await call({ ...base(), action: 'finish', zip, notes: notes.trim() });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setDemo(res.status === 'demo');
    go(5);
  }

  if (hazard) {
    return (
      <div className="screen">
        <h2 ref={heading} tabIndex={-1}>Your safety comes first</h2>
        <div className="warning" role="alert">
          For an immediate safety hazard, move away from the affected area and contact emergency services or a qualified emergency
          professional from a safe location. Do not wait for this report.
        </div>
        <button type="button" className="secondary" onClick={startOver}>Start over</button>
      </div>
    );
  }

  if (step === 5) {
    return (
      <Confirmation
        projectKey={key.current}
        email={email.trim()}
        projects={a.services.map(nameOf)}
        warn={HAZARD.test(`${a.text} ${notes}`)}
        demo={demo}
        heading={heading}
        onEmail={setEmail}
        onStartOver={startOver}
      />
    );
  }

  const shown = entry ? step - 1 : step;
  const total = entry ? 3 : 4;

  return (
    <form className="screen" onSubmit={next} noValidate>
      <div className="topline">
        <button type="button" className="back" onClick={back} style={step === 1 ? { visibility: 'hidden' } : undefined}>← Back</button>
        <span>Step {shown} of {total}</span>
      </div>
      <div className="bar" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => <i key={i} className={i < shown ? 'on' : ''} />)}
      </div>

      {step > 1 && (
        <div className="tag">
          {nameOf(main)}{a.services.length > 1 && ` + ${a.services.length - 1} more`}{' '}
          <button type="button" onClick={() => { setEntry(false); go(1); }}>Change</button>
        </div>
      )}

      {step === 1 && (
        <>
          <h2 ref={heading} tabIndex={-1}>What would you like to improve?</h2>
          <p className="sub">Get a free personalized report to help you make smarter choices and avoid unnecessary costs.</p>
          <div className="choose-label" id="choose">Select all the projects you need help with.</div>
          <div className="tiles" role="group" aria-labelledby="choose">
            {POPULAR.map(s => (
              <button key={s.slug} type="button" className="tile" aria-pressed={a.services.includes(s.slug)} onClick={() => choose(s.slug)}>
                <span className="icon-wrap">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={s.icon} />
                  </svg>
                </span>
                {s.name}
              </button>
            ))}
          </div>
          <div className="selection-info" aria-live="polite">
            {a.services.length > 0 && <>{a.services.length} selected <span className="primary-label">· Main project: {nameOf(main)}</span></>}
          </div>
          <button type="button" className="more" aria-expanded={more} aria-controls="extra" onClick={() => setMore(!more)}>
            {more ? 'Show fewer services ↑' : 'See more services ↓'}
          </button>
          <div className="extra" id="extra" hidden={!more} role="group" aria-label="More services">
            {MORE.map(s => (
              <button key={s.slug} type="button" aria-pressed={a.services.includes(s.slug)} onClick={() => choose(s.slug)}>{s.name}</button>
            ))}
          </div>
          <label className="field" htmlFor="initial">Anything else you need? <span>(optional)</span></label>
          <input
            type="text" id="initial" maxLength={500} placeholder="e.g. A leaking roof and a drafty back door"
            value={a.text} onChange={e => { setA({ ...a, text: e.target.value }); setError(''); }}
          />
        </>
      )}

      {step === 2 && (
        <>
          <h2 ref={heading} tabIndex={-1}>Let’s get into the details</h2>
          <p className="sub">
            A couple of details help us find guidance that fits your {main === 'other' ? '' : `${nameOf(main).toLowerCase()} `}project.
          </p>
          {a.services.length > 1 && (
            <p className="other-projects">
              We’ll also include {a.services.slice(1).map(nameOf).join(', ')} in your report. You can add details on the last screen.
            </p>
          )}
          <Chips id="scope" label={questions.scope.label} options={questions.scope.options} value={a.scope} onPick={v => answer('scope', v)} />
          <Chips id="detail" label={questions.detail.label} options={questions.detail.options} value={a.detail} onPick={v => answer('detail', v)} />
        </>
      )}

      {step === 3 && (
        <>
          <h2 ref={heading} tabIndex={-1} id="when">When are you planning to start?</h2>
          <Chips labelledBy="when" options={TIMELINES} value={a.timeline} onPick={v => answer('timeline', v)} />
          <div className="summary">
            <b>Your personalized project report</b>
            Find out what affects your costs, where you may be able to save, and what to ask before spending money. We’ll send your free report by email.
          </div>
          <label className="field" htmlFor="email">Email address</label>
          <input
            id="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com"
            value={email} onChange={e => { setEmail(e.target.value); setError(''); }}
          />
          <label className="check">
            <input type="checkbox" required checked={marketing} onChange={e => { setMarketing(e.target.checked); setError(''); }} /> <span>{MARKETING_TEXT}</span>
          </label>
          <input
            type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website}
            onChange={e => setWebsite(e.target.value)} style={{ position: 'absolute', left: -9999, width: 1 }}
          />
        </>
      )}

      {step === 4 && (
        <>
          <h2 ref={heading} tabIndex={-1}>Let’s personalize your project report</h2>
          <p className="sub">A few final details can help us find more relevant options and potential savings for your home.</p>
          <label className="field" htmlFor="zip">Your ZIP code</label>
          <input
            id="zip" type="text" inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="e.g. 73120"
            value={zip} onChange={e => { setZip(e.target.value.replace(/\D/g, '')); setError(''); }}
          />
          <p className="hint">Your location helps us identify relevant local options, cost factors and potential savings in your area, where available.</p>
          <div className="detail-invite">
            <strong>Help us find more ways for you to save.</strong> The more you tell us about your needs, budget or concerns, the better we
            can tailor your report and help you avoid unnecessary expenses.
          </div>
          <label className="field" htmlFor="notes">Tell us more about your project <span>(optional)</span></label>
          {a.text && <p className="hint" style={{ margin: '0 0 8px' }}>You already told us: {a.text}. Add anything else below.</p>}
          <textarea
            id="notes" maxLength={1800} value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="e.g. Two windows are drafty, my budget is $6,000, and I also need a new back door…"
          />
          <p className="hint">Problems, preferences, budget or other projects. Please leave out names, phone numbers and addresses.</p>
        </>
      )}

      <div className="actions">
        <div className="error" role="alert">{error}</div>
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'One moment…' : step === 4 ? 'Send my free report' : 'Continue'} <span aria-hidden="true">→</span>
        </button>
        {step === 1 && <p className="foot">Free to use · No obligation</p>}
        {step === 3 && <p className="foot">Your report may include relevant partner offers. See our <a href="/privacy" target="_blank">Privacy Policy</a>.</p>}
      </div>
    </form>
  );
}

type ChipsProps = { id?: string; label?: string; labelledBy?: string; options: string[]; value: string; onPick: (v: string) => void };

function Chips({ id, label, labelledBy, options, value, onPick }: ChipsProps): ReactNode {
  return (
    <>
      {label && <div className="field" id={`${id}-label`}>{label}</div>}
      <div className="chips" role="group" aria-labelledby={labelledBy ?? `${id}-label`}>
        {options.map(o => (
          <button key={o} type="button" className="chip" aria-pressed={value === o} onClick={() => onPick(o)}>{o}</button>
        ))}
      </div>
    </>
  );
}
