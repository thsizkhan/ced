// Cost estimate engine shared by the calculators (quick range) and the leads API
// (detailed breakdown). National unit prices are 2026 typical installed ranges,
// scaled by a local cost factor (from the city page or the visitor's choice).

import type { ServiceSlug } from './services';

export type Option = { value: string; label: string };

export type Field = {
  key: string;
  label: string;
  help?: string;
  type: 'select' | 'number';
  options?: Option[];
  min?: number;
  max?: number;
  step?: number;
  defaultValue: string;
};

export type Inputs = Record<string, string>;

export type LineItem = { label: string; low: number; high: number; note?: string };

export type Estimate = {
  low: number;
  high: number;
  summary: string;
  items: LineItem[];
  tips: string[];
};

type Range = [number, number];

// ─── Roofing ──────────────────────────────────────────────────────────────

const ROOF_MATERIAL: Record<string, { label: string; perSqFt: Range; life: string }> = {
  '3tab': { label: '3-tab asphalt shingles', perSqFt: [3.75, 5.5], life: '15–20 years' },
  architectural: { label: 'Architectural asphalt shingles', perSqFt: [4.25, 7.0], life: '25–30 years' },
  impact: { label: 'Impact-resistant (Class 4) shingles', perSqFt: [5.25, 8.5], life: '30+ years' },
  'metal-shingle': { label: 'Metal shingles', perSqFt: [8.5, 13.5], life: '40–60 years' },
  'standing-seam': { label: 'Standing-seam metal', perSqFt: [11.0, 18.0], life: '40–70 years' },
  tile: { label: 'Concrete or clay tile', perSqFt: [11.0, 22.0], life: '50+ years' },
};

const ROOF_PITCH: Record<string, { label: string; area: number; labor: number }> = {
  low: { label: 'Low (walkable)', area: 1.12, labor: 1.0 },
  medium: { label: 'Medium', area: 1.22, labor: 1.05 },
  steep: { label: 'Steep (hard to walk)', area: 1.4, labor: 1.25 },
};

const STORIES: Record<string, { label: string; labor: number }> = {
  '1': { label: '1 story', labor: 1.0 },
  '2': { label: '2 stories', labor: 1.07 },
  '3': { label: '3+ stories', labor: 1.15 },
};

const TEAROFF: Record<string, { label: string; perSqFt: Range }> = {
  '0': { label: 'No tear-off (overlay)', perSqFt: [0, 0] },
  '1': { label: '1 layer', perSqFt: [0.6, 1.2] },
  '2': { label: '2+ layers', perSqFt: [1.2, 2.25] },
};

// ─── Bathroom ─────────────────────────────────────────────────────────────

const BATH_SIZE: Record<string, { label: string; sqft: number }> = {
  half: { label: 'Half bath (about 25 sq ft)', sqft: 25 },
  small: { label: 'Small full bath (about 40 sq ft)', sqft: 40 },
  standard: { label: 'Standard full bath (about 55 sq ft)', sqft: 55 },
  primary: { label: 'Primary bath (about 100 sq ft)', sqft: 100 },
  large: { label: 'Large primary suite (about 150 sq ft)', sqft: 150 },
};

const BATH_SCOPE: Record<string, { label: string; perSqFt: Range; min: Range }> = {
  refresh: { label: 'Refresh (vanity, toilet, lighting, paint)', perSqFt: [110, 190], min: [4000, 7000] },
  midrange: { label: 'Mid-range (new tub or tiled shower, floor, vanity)', perSqFt: [210, 360], min: [9000, 15000] },
  upscale: { label: 'Upscale (custom tile, frameless glass, premium fixtures)', perSqFt: [370, 620], min: [20000, 32000] },
};

const BATH_EXTRAS: Record<string, { label: string; cost: Range }> = {
  tubToShower: { label: 'Tub-to-walk-in-shower conversion', cost: [3000, 9000] },
  movePlumbing: { label: 'Move plumbing (toilet, shower or sink location)', cost: [2000, 8000] },
  doubleVanity: { label: 'Upgrade to double vanity', cost: [1500, 4500] },
  heatedFloor: { label: 'Heated floor', cost: [800, 2500] },
};

// ─── Windows ──────────────────────────────────────────────────────────────

const WINDOW_MATERIAL: Record<string, { label: string; each: Range }> = {
  vinyl: { label: 'Vinyl', each: [550, 1150] },
  aluminum: { label: 'Aluminum', each: [500, 1100] },
  fiberglass: { label: 'Fiberglass', each: [850, 1700] },
  composite: { label: 'Composite', each: [850, 1600] },
  wood: { label: 'Wood or wood-clad', each: [1000, 2200] },
};

const WINDOW_STYLE: Record<string, { label: string; mult: number }> = {
  'double-hung': { label: 'Double-hung / single-hung', mult: 1.0 },
  slider: { label: 'Sliding', mult: 0.95 },
  casement: { label: 'Casement or awning', mult: 1.18 },
  picture: { label: 'Picture (fixed)', mult: 1.1 },
  mixed: { label: 'Mix of styles', mult: 1.07 },
};

const WINDOW_GLASS: Record<string, { label: string; mult: number }> = {
  double: { label: 'Double-pane low-E (standard)', mult: 1.0 },
  triple: { label: 'Triple-pane', mult: 1.18 },
  impact: { label: 'Impact-rated (hurricane)', mult: 1.75 },
};

const WINDOW_INSTALL: Record<string, { label: string; mult: number }> = {
  insert: { label: 'Insert / pocket (keep existing frame)', mult: 1.0 },
  'full-frame': { label: 'Full-frame (down to the studs)', mult: 1.32 },
};

// ─── Field definitions ────────────────────────────────────────────────────

const opts = <T extends { label: string }>(rec: Record<string, T>): Option[] =>
  Object.entries(rec).map(([value, v]) => ({ value, label: v.label }));

export const FIELDS: Record<ServiceSlug, Field[]> = {
  roofing: [
    { key: 'homeSqft', label: 'Home size (living area, sq ft)', type: 'number', min: 500, max: 10000, step: 50, defaultValue: '2000' },
    { key: 'stories', label: 'Stories', type: 'select', options: opts(STORIES), defaultValue: '1' },
    { key: 'pitch', label: 'Roof pitch', type: 'select', options: opts(ROOF_PITCH), defaultValue: 'medium' },
    { key: 'material', label: 'New roof material', type: 'select', options: opts(ROOF_MATERIAL), defaultValue: 'architectural' },
    { key: 'tearoff', label: 'Old layers to remove', type: 'select', options: opts(TEAROFF), defaultValue: '1' },
  ],
  'bathroom-remodeling': [
    { key: 'size', label: 'Bathroom size', type: 'select', options: opts(BATH_SIZE), defaultValue: 'standard' },
    { key: 'scope', label: 'Finish level', type: 'select', options: opts(BATH_SCOPE), defaultValue: 'midrange' },
    { key: 'tubToShower', label: 'Convert tub to walk-in shower?', type: 'select', options: [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }], defaultValue: 'no' },
    { key: 'movePlumbing', label: 'Move any fixtures?', type: 'select', options: [{ value: 'no', label: 'No, keep the layout' }, { value: 'yes', label: 'Yes' }], defaultValue: 'no' },
    { key: 'doubleVanity', label: 'Double vanity?', type: 'select', options: [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }], defaultValue: 'no' },
    { key: 'heatedFloor', label: 'Heated floor?', type: 'select', options: [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }], defaultValue: 'no' },
  ],
  'window-replacement': [
    { key: 'count', label: 'Number of windows', type: 'number', min: 1, max: 60, step: 1, defaultValue: '10' },
    { key: 'material', label: 'Frame material', type: 'select', options: opts(WINDOW_MATERIAL), defaultValue: 'vinyl' },
    { key: 'style', label: 'Window style', type: 'select', options: opts(WINDOW_STYLE), defaultValue: 'double-hung' },
    { key: 'glass', label: 'Glass', type: 'select', options: opts(WINDOW_GLASS), defaultValue: 'double' },
    { key: 'install', label: 'Installation type', type: 'select', options: opts(WINDOW_INSTALL), defaultValue: 'insert' },
    { key: 'stories', label: 'Stories', type: 'select', options: opts(STORIES), defaultValue: '1' },
  ],
};

export function defaultInputs(service: ServiceSlug): Inputs {
  return Object.fromEntries(FIELDS[service].map(f => [f.key, f.defaultValue]));
}

/** Validates inputs against FIELDS; returns cleaned inputs or null. */
export function sanitizeInputs(service: ServiceSlug, raw: unknown): Inputs | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const out: Inputs = {};
  for (const f of FIELDS[service]) {
    const v = src[f.key];
    if (typeof v !== 'string' && typeof v !== 'number') return null;
    const s = String(v).trim();
    if (f.type === 'select') {
      if (!f.options?.some(o => o.value === s)) return null;
    } else {
      const n = Number(s);
      if (!Number.isFinite(n) || n < (f.min ?? 0) || n > (f.max ?? Infinity)) return null;
    }
    out[f.key] = s;
  }
  return out;
}

// ─── Engine ───────────────────────────────────────────────────────────────

const round = (n: number, to = 100) => Math.round(n / to) * to;
const scale = (r: Range, k: number): Range => [r[0] * k, r[1] * k];

function sum(items: LineItem[]): Range {
  return items.reduce<Range>((acc, i) => [acc[0] + i.low, acc[1] + i.high], [0, 0]);
}

function finish(items: LineItem[], summary: string, tips: string[]): Estimate {
  const rounded = items.map(i => ({ ...i, low: round(i.low, 50), high: round(i.high, 50) }));
  const [low, high] = sum(items);
  return { low: round(low, 500), high: round(high, 500), summary, items: rounded, tips };
}

function roofing(i: Inputs, f: number): Estimate {
  const sqft = Number(i.homeSqft);
  const stories = STORIES[i.stories];
  const pitch = ROOF_PITCH[i.pitch];
  const mat = ROOF_MATERIAL[i.material];
  const tear = TEAROFF[i.tearoff];
  const storyCount = Math.min(Number(i.stories), 3);
  const footprint = sqft / storyCount;
  const roofArea = footprint * pitch.area * 1.05; // overhangs, waste
  const squares = roofArea / 100;
  const laborMult = pitch.labor * stories.labor;

  // Installed price ≈ 40% materials / 60% labor & overhead.
  const base = scale(mat.perSqFt, roofArea * f);
  const materials: Range = [base[0] * 0.4, base[1] * 0.4];
  const labor: Range = [base[0] * 0.6 * laborMult, base[1] * 0.6 * laborMult];
  const tearoff = scale(tear.perSqFt, roofArea * f * stories.labor);
  const underlay = scale([0.15, 0.35], roofArea * f);
  const flashing = scale([600, 1600], f);
  const permit = scale([200, 900], f);
  const deckingSheets: Range = [0, Math.ceil(squares * 0.12 * 3.125)]; // up to ~12% of deck
  const decking = scale([deckingSheets[0] * 70, deckingSheets[1] * 115], f);

  const items: LineItem[] = [
    { label: `${mat.label}: materials`, low: materials[0], high: materials[1], note: `About ${Math.round(squares)} squares (${Math.round(roofArea).toLocaleString()} sq ft of roof)` },
    { label: 'Installation labor', low: labor[0], high: labor[1], note: `${pitch.label} pitch, ${stories.label}` },
  ];
  if (tear.perSqFt[1] > 0) items.push({ label: `Tear-off and disposal (${tear.label})`, low: tearoff[0], high: tearoff[1] });
  items.push(
    { label: 'Ice-and-water shield and drip edge upgrades', low: underlay[0], high: underlay[1] },
    { label: 'Flashing, vents and pipe boots', low: flashing[0], high: flashing[1] },
    { label: 'Decking repair allowance', low: decking[0], high: decking[1], note: `0 to ${deckingSheets[1]} sheets of plywood, found at tear-off` },
    { label: 'Permit and inspection', low: permit[0], high: permit[1] },
  );

  return finish(items, `${mat.label} on a ${sqft.toLocaleString()} sq ft, ${stories.label} home. Expected life: ${mat.life}.`, [
    'Ask every roofer to price the same material, underlayment and tear-off so the quotes compare like for like.',
    'Get the decking price per sheet in writing. It is the most common surprise on a roofing bill.',
    i.material === 'impact' ? 'Ask your insurer about a discount for Class 4 shingles, and keep the certificate the roofer gives you.' : 'In hail areas, ask your insurer whether Class 4 impact-resistant shingles would lower your premium.',
    'Late fall and winter can be slower seasons for roofers in many areas, which can mean better pricing.',
  ]);
}

function bathroom(i: Inputs, f: number): Estimate {
  const size = BATH_SIZE[i.size];
  const scope = BATH_SCOPE[i.scope];
  let base = scale(scope.perSqFt, size.sqft);
  base = [Math.max(base[0], scope.min[0]), Math.max(base[1], scope.min[1])];
  base = scale(base, f);

  const split: [string, number][] = [
    ['Demolition and disposal', 0.07],
    ['Plumbing rough-in and fixtures (toilet, faucets, valves)', 0.2],
    ['Shower or tub, tile and waterproofing', 0.27],
    ['Flooring', 0.1],
    ['Vanity, countertop and mirror', 0.16],
    ['Electrical, lighting and exhaust fan', 0.08],
    ['Drywall, paint and trim', 0.07],
    ['Permits, cleanup and project management', 0.05],
  ];
  const items: LineItem[] = split.map(([label, share]) => ({ label, low: base[0] * share, high: base[1] * share }));

  for (const [key, extra] of Object.entries(BATH_EXTRAS)) {
    if (i[key] === 'yes') {
      const c = scale(extra.cost, f);
      items.push({ label: extra.label, low: c[0], high: c[1] });
    }
  }
  const contingency = sum(items);
  items.push({ label: 'Contingency for hidden damage (10%)', low: contingency[0] * 0.1, high: contingency[1] * 0.1, note: 'Rotted subfloor, old pipes or wiring found during demolition' });

  return finish(items, `${scope.label.split(' (')[0]} remodel of a ${size.label.toLowerCase()}.`, [
    i.movePlumbing === 'yes'
      ? 'Moving fixtures is the biggest cost driver. Ask each remodeler to price the job both with and without the move.'
      : 'Keeping the plumbing where it is, as you plan to, is the biggest money saver in a bath remodel.',
    'Ask for allowances (tile, vanity, fixtures) in dollars so you can compare quotes and choose your own finishes.',
    'Porcelain tile and ready-made vanities look high-end at a fraction of custom prices.',
    'Confirm who pulls the plumbing and electrical permits.',
  ]);
}

function windows(i: Inputs, f: number): Estimate {
  const n = Math.round(Number(i.count));
  const mat = WINDOW_MATERIAL[i.material];
  const style = WINDOW_STYLE[i.style];
  const glass = WINDOW_GLASS[i.glass];
  const inst = WINDOW_INSTALL[i.install];
  const stories = STORIES[i.stories];
  const volume = n >= 20 ? 0.92 : n >= 10 ? 0.96 : n <= 3 ? 1.1 : 1.0;

  const each = scale(mat.each, style.mult * glass.mult * volume * f);
  // Installed price ≈ 65% unit / 35% labor; full-frame and upper floors add labor.
  const unit = scale(each, n * 0.65);
  const labor = scale(each, n * 0.35 * inst.mult * stories.labor);
  const extraFrame = inst.mult > 1 ? scale(each, n * 0.65 * (inst.mult - 1) * 0.5) : null;
  const trim = scale([40, 120], n * f);
  const disposal = scale([150, 450], f);

  const items: LineItem[] = [
    { label: `${n} ${mat.label.toLowerCase()} ${style.label.toLowerCase()} windows`, low: unit[0], high: unit[1], note: `${glass.label}; about $${round(each[0], 10).toLocaleString()}–$${round(each[1], 10).toLocaleString()} per window installed` },
    { label: `Installation labor (${inst.label.split(' (')[0].toLowerCase()})`, low: labor[0], high: labor[1], note: stories.label },
  ];
  if (extraFrame) items.push({ label: 'Full-frame extras: new jambs, flashing, insulation', low: extraFrame[0], high: extraFrame[1] });
  items.push(
    { label: 'Interior and exterior trim, caulk and capping', low: trim[0], high: trim[1] },
    { label: 'Removal and disposal of old windows', low: disposal[0], high: disposal[1] },
  );

  return finish(items, `${n} ${mat.label.toLowerCase()} windows, ${glass.label.toLowerCase()}, ${inst.label.split(' (')[0].toLowerCase()} installation.`, [
    'Compare the total installed price, not “buy one get one” offers built on a high list price.',
    'Check the NFRC label on each quote: compare U-factor and SHGC, not just brand names.',
    n < 8 ? 'Adding more windows to the same order usually lowers the price per window.' : 'At your order size, ask for a per-window price so you can drop a few windows if needed.',
    'Ask whether your utility offers rebates for ENERGY STAR windows.',
  ]);
}

export function estimate(service: ServiceSlug, inputs: Inputs, costFactor = 1): Estimate {
  const f = Math.min(Math.max(costFactor, 0.7), 1.5);
  if (service === 'roofing') return roofing(inputs, f);
  if (service === 'bathroom-remodeling') return bathroom(inputs, f);
  return windows(inputs, f);
}

export function formatUsd(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US');
}
