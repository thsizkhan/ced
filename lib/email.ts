import { formatUsd, type Estimate } from './estimate';
import { SITE_URL } from './site';

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function estimateEmail(serviceName: string, servicePath: string, est: Estimate) {
  const rows = est.items
    .map(i => `<tr><td style="padding:8px;border-bottom:1px solid #e3e0d8">${esc(i.label)}${i.note ? `<br><span style="color:#5b665b;font-size:12px">${esc(i.note)}</span>` : ''}</td><td style="padding:8px;border-bottom:1px solid #e3e0d8;text-align:right;white-space:nowrap">${formatUsd(i.low)} – ${formatUsd(i.high)}</td></tr>`)
    .join('');
  const tips = est.tips.map(t => `<li style="margin-bottom:6px">${esc(t)}</li>`).join('');
  const url = `${SITE_URL}${servicePath}?utm_source=email&utm_medium=estimate`;
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f7f5f0;color:#182218;margin:0;padding:24px">
<div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #e3e0d8;border-radius:12px;padding:24px">
<p style="font-weight:800;font-size:18px;margin:0 0 16px">TrueQuote <span style="color:#c47b2a">Homes</span></p>
<h1 style="font-size:22px;margin:0 0 8px">Your ${esc(serviceName.toLowerCase())} estimate: ${formatUsd(est.low)} – ${formatUsd(est.high)}</h1>
<p style="color:#5b665b;margin:0 0 16px">${esc(est.summary)}</p>
<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
<tr><td style="padding:8px;font-weight:800">Estimated total</td><td style="padding:8px;font-weight:800;text-align:right">${formatUsd(est.low)} – ${formatUsd(est.high)}</td></tr></table>
<h2 style="font-size:16px;margin:20px 0 8px">How to keep the price down</h2><ul style="padding-left:18px;color:#3a453a">${tips}</ul>
<p style="margin:22px 0"><a href="${url}" style="background:#c47b2a;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700">Compare free quotes from local pros</a></p>
<p style="font-size:12px;color:#8a938a">Estimates are typical ranges for planning only, not bids. TrueQuote Homes is an independent comparison service and may receive compensation from partners. You received this because you asked for an estimate on truequotehomes.com. Reply "unsubscribe" to stop emails.</p>
</div></body></html>`;
  const text = [
    `Your ${serviceName.toLowerCase()} estimate: ${formatUsd(est.low)} - ${formatUsd(est.high)}`,
    est.summary,
    '',
    ...est.items.map(i => `${i.label}: ${formatUsd(i.low)} - ${formatUsd(i.high)}`),
    '',
    `Compare free quotes: ${url}`,
  ].join('\n');
  return { subject: `Your ${serviceName.toLowerCase()} estimate: ${formatUsd(est.low)} – ${formatUsd(est.high)}`, html, text };
}

/** Sends through Resend's REST API when RESEND_API_KEY is set. Returns true if sent. */
export async function sendEmail(to: string, msg: { subject: string; html: string; text: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || 'TrueQuote Homes <estimates@truequotehomes.com>',
      to: [to],
      reply_to: 'hello@truequotehomes.com',
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
    }),
  });
  if (!res.ok) {
    console.error('[email] Resend error', res.status, await res.text().catch(() => ''));
    return false;
  }
  return true;
}
