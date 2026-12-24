import { SITE_NAME, SITE_URL } from '../site';
import { config } from './config';
import type { Report } from './report';

export const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const HAZARD_TEXT =
  'If there is an immediate safety hazard, move to a safe location and contact emergency services or an appropriate emergency professional. Do not rely on this report.';
const note = (r: Report) =>
  `This report is general guidance${r.source === 'gpt' ? ' prepared with the help of AI' : ''}, based on the answers you gave. It is not a quote or an inspection. Have a qualified professional assess your home before you decide.`;

export const unsubscribeUrl = (token: string) => `${SITE_URL}/unsubscribe?t=${token}`;

export function reportEmail(r: Report, token: string) {
  const main = r.sections[0];
  const more = r.sections.length - 1;
  const subject = `Your project report: ${main.title}${more ? ` + ${more} more` : ''}`.slice(0, 120);
  const why = `You received this because you asked for a project report on ${SITE_URL.replace('https://', '')}.`;

  const list = (heading: string, items: string[]) =>
    `<h3 style="font-size:14px;margin:18px 0 6px;color:#174332">${heading}</h3><ul style="margin:0;padding:0 0 0 20px">${items
      .map(i => `<li style="margin:0 0 7px">${esc(i)}</li>`)
      .join('')}</ul>`;
  const sections = r.sections
    .map(
      s => `<tr><td style="padding:26px 28px 18px;border-top:1px solid #d9e1d8">
<h2 style="font-size:21px;line-height:1.25;margin:0 0 8px;color:#172d27">${esc(s.title)}</h2>
<p style="margin:0;color:#64716a">${esc(s.understood)}</p>
${list('What affects your cost', s.costFactors)}
${list('Where you may be able to save', s.savings)}
${list('Ask before you pay', s.questions)}
</td></tr>`,
    )
    .join('\n');

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f6f5ef;color:#172d27;font:15px/1.6 'Segoe UI',Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${esc(r.summary.slice(0, 140))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f5ef"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #e3e6dc;border-radius:16px;text-align:left">
<tr><td style="padding:26px 28px;background:#173d30;border-radius:16px 16px 0 0;color:#ffffff">
<p style="margin:0 0 14px;font-size:15px;font-weight:700">TrueQuote Homes</p>
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:31px;line-height:1.12;margin:0">Your project report</h1>
</td></tr>
<tr><td style="padding:24px 28px">${r.hazard ? `<p style="margin:0 0 16px;padding:12px;border:1px solid #e3c58f;border-radius:10px;background:#fff6e4;color:#6e4610">${esc(HAZARD_TEXT)}</p>` : ''}
<p style="margin:0">${esc(r.summary)}</p></td></tr>
${sections}
<tr><td style="padding:22px 28px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="background:#edf5ec;border-radius:12px;padding:18px 20px">
<h2 style="font-size:18px;margin:0 0 8px;color:#174332">Your next steps</h2>
<ol style="margin:0;padding:0 0 0 20px">${r.nextSteps.map(s => `<li style="margin:0 0 7px">${esc(s)}</li>`).join('')}</ol>
</td></tr></table>
<p style="margin:18px 0 0;font-size:12px;color:#64716a">${esc(note(r))}</p></td></tr>
</table>
<p style="max-width:600px;margin:16px auto 0;padding:0 16px;font-size:12px;line-height:1.6;color:#64716a">${esc(why)}<br>
<a href="${unsubscribeUrl(token)}" style="color:#64716a">Unsubscribe from marketing emails</a> · <a href="${SITE_URL}/privacy" style="color:#64716a">Privacy Policy</a>${config.businessLine ? `<br>${esc(config.businessLine)}` : ''}</p>
</td></tr></table></body></html>`;

  const block = (heading: string, items: string[]) => `${heading}:\n${items.map(i => `- ${i}`).join('\n')}`;
  const text = [
    `YOUR PROJECT REPORT | ${SITE_NAME}`,
    ...(r.hazard ? [HAZARD_TEXT] : []),
    r.summary,
    ...r.sections.map(s =>
      [s.title.toUpperCase(), s.understood, block('What affects your cost', s.costFactors), block('Where you may be able to save', s.savings), block('Ask before you pay', s.questions)].join('\n\n'),
    ),
    `YOUR NEXT STEPS\n\n${r.nextSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
    note(r),
    `${why}\nUnsubscribe from marketing emails: ${unsubscribeUrl(token)}${config.businessLine ? `\n${config.businessLine}` : ''}`,
  ].join('\n\n');

  return { subject, html, text };
}
