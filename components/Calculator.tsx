'use client';

import { useMemo, useState } from 'react';
import BeaconLink from './BeaconLink';
import { FIELDS, defaultInputs, estimate, formatUsd, type Estimate, type Inputs } from '@/lib/estimate';
import type { ServiceSlug } from '@/lib/services';

export type AreaOption = { slug: string; label: string; costFactor: number };

interface Props {
  service: ServiceSlug;
  beacon: string;
  title: string;
  /** Fixed local area (city pages). */
  area?: AreaOption;
  /** Area picker options (hub and calculator pages). */
  areas?: AreaOption[];
}

type PixelWindow = Window & { fbq?: (...args: unknown[]) => void };

const NATIONAL: AreaOption = { slug: 'us', label: 'US average', costFactor: 1 };

export default function Calculator({ service, beacon, title, area, areas }: Props) {
  const fields = FIELDS[service];
  const [inputs, setInputs] = useState<Inputs>(() => defaultInputs(service));
  const [areaSlug, setAreaSlug] = useState(area?.slug ?? NATIONAL.slug);
  const [email, setEmail] = useState('');
  const [zip, setZip] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState<Estimate | null>(null);
  const [emailed, setEmailed] = useState(false);

  const currentArea = area ?? [NATIONAL, ...(areas ?? [])].find(a => a.slug === areaSlug) ?? NATIONAL;

  const valid = fields.every(f => {
    if (f.type !== 'number') return true;
    const n = Number(inputs[f.key]);
    return inputs[f.key] !== '' && Number.isFinite(n) && n >= (f.min ?? 0) && n <= (f.max ?? Infinity);
  });

  const quick = useMemo(
    () => (valid ? estimate(service, inputs, currentArea.costFactor) : null),
    [service, inputs, currentArea.costFactor, valid],
  );

  function update(key: string, value: string) {
    setInputs(prev => ({ ...prev, [key]: value }));
    setDetail(null);
  }

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Please enter a valid email address.');
    if (!/^\d{5}$/.test(zip.trim())) return setError('Please enter a 5-digit US ZIP code.');
    if (!consent) return setError('Please tick the box so we can email your estimate.');

    setBusy(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const utm: Record<string, string> = {};
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'sub1', 'sub3'].forEach(k => {
        const v = params.get(k);
        if (v) utm[k] = v.slice(0, 100);
      });
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service,
          inputs,
          area: currentArea.slug,
          email: email.trim(),
          zip: zip.trim(),
          consent: true,
          page: window.location.pathname,
          utm,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setDetail(data.estimate as Estimate);
      setEmailed(Boolean(data.emailed));
      try { (window as PixelWindow).fbq?.('trackCustom', 'EstimateUnlocked', { content_name: beacon }); } catch { /* ignore */ }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="calc" id="calculator">
      <div className="calc-head">
        <h2>{title}</h2>
        <span className="muted" style={{ fontSize: '.85rem' }}>Free · about 30 seconds</span>
      </div>

      <div className="calc-fields">
        {!area && areas && areas.length > 0 && (
          <div className="field">
            <label htmlFor={`${service}-area`}>Your area</label>
            <select id={`${service}-area`} value={areaSlug} onChange={e => { setAreaSlug(e.target.value); setDetail(null); }}>
              {[NATIONAL, ...areas].map(a => <option key={a.slug} value={a.slug}>{a.label}</option>)}
            </select>
          </div>
        )}
        {fields.map(f => (
          <div className="field" key={f.key}>
            <label htmlFor={`${service}-${f.key}`}>{f.label}</label>
            {f.type === 'select' ? (
              <select id={`${service}-${f.key}`} value={inputs[f.key]} onChange={e => update(f.key, e.target.value)}>
                {f.options!.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <input
                id={`${service}-${f.key}`}
                type="number"
                inputMode="numeric"
                min={f.min}
                max={f.max}
                step={f.step}
                value={inputs[f.key]}
                onChange={e => update(f.key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>

      <div className="range-box" aria-live="polite">
        <div className="label">Estimated cost{area ? ` in ${area.label}` : currentArea.slug !== 'us' ? ` in ${currentArea.label}` : ''}</div>
        {quick ? (
          <>
            <div className="range">{formatUsd(quick.low)} – {formatUsd(quick.high)}</div>
            <div className="summary">{quick.summary}</div>
          </>
        ) : (
          <div className="summary">Enter a value in range to see your estimate.</div>
        )}
      </div>

      {!detail && quick && (
        <form className="gate" onSubmit={unlock} noValidate>
          <h3>Get the full line-by-line breakdown</h3>
          <p className="small">See what goes into this price (materials, labor, tear-off, permits and the extras contractors often leave out) and get a copy by email.</p>
          <table className="breakdown blurred" aria-hidden="true">
            <tbody>
              {quick.items.slice(0, 3).map(i => (
                <tr key={i.label}><td>{i.label}</td><td className="num-cell">$0,000 – $0,000</td></tr>
              ))}
            </tbody>
          </table>
          <div className="gate-row" style={{ marginTop: 12 }}>
            <div className="field">
              <label htmlFor={`${service}-email`}>Email</label>
              <input id={`${service}-email`} type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor={`${service}-zip`}>ZIP code</label>
              <input id={`${service}-zip`} inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="12345" value={zip} onChange={e => setZip(e.target.value.replace(/\D/g, ''))} />
            </div>
            <div className="field" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button className="btn btn-green" type="submit" disabled={busy} style={{ width: '100%' }}>
                {busy ? 'Loading…' : 'Show breakdown'}
              </button>
            </div>
          </div>
          <label className="consent">
            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
            <span>Email me this estimate and occasional home cost tips from TrueQuote Homes. Unsubscribe anytime. See our <a href="/privacy">Privacy Policy</a>.</span>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      )}

      {detail && (
        <div style={{ marginTop: 18 }}>
          <h3>Your detailed estimate</h3>
          <p className="muted" style={{ fontSize: '.9rem' }}>{detail.summary}{emailed ? ' A copy is on its way to your inbox.' : ''}</p>
          <table className="breakdown">
            <thead>
              <tr><th>Item</th><th className="num-cell">Low</th><th className="num-cell">High</th></tr>
            </thead>
            <tbody>
              {detail.items.map(i => (
                <tr key={i.label}>
                  <td>{i.label}{i.note && <span className="note">{i.note}</span>}</td>
                  <td className="num-cell">{formatUsd(i.low)}</td>
                  <td className="num-cell">{formatUsd(i.high)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td>Estimated total</td><td className="num-cell">{formatUsd(detail.low)}</td><td className="num-cell">{formatUsd(detail.high)}</td></tr>
            </tfoot>
          </table>
          <h3 style={{ marginTop: 18 }}>How to keep the price down</h3>
          <ul className="check-list" style={{ marginTop: 8 }}>
            {detail.tips.map(t => <li key={t}>{t}</li>)}
          </ul>
          <div className="result-cta">
            <p style={{ marginBottom: 10, fontWeight: 600 }}>See what local pros would actually charge.</p>
            <BeaconLink service={beacon} className="btn btn-amber">Compare free quotes →</BeaconLink>
          </div>
        </div>
      )}

      <p className="disclosure">Estimates are typical 2026 ranges for planning only. Your contractor’s quote will depend on an inspection of your home.</p>
    </div>
  );
}
