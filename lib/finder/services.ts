// The Finder's service list. The engine reads everything it needs from here:
// to add a service or change a question, edit this file only.

export type Question = { label: string; options: string[] };

export type FinderService = {
  slug: string;
  name: string;
  /** Shown as one of the first six tiles. All others sit under "See more services". */
  popular?: boolean;
  /** SVG path for the tile icon (24 x 24). */
  icon?: string;
  /** The two project questions. Services without their own use GENERAL_QUESTIONS. */
  scope?: Question;
  detail?: Question;
  /** Finds this service in free text. */
  match?: RegExp;
  /** Pre-fills an answer when the visitor's text already gives it. */
  prefill?: { field: 'scope' | 'detail'; when: RegExp; answer: string }[];
  /** Guidance for the report that is sent when GPT is unavailable. */
  guide?: Guide;
};

export type Guide = { costFactors: string[]; savings: string[]; questions: string[] };

export const GENERAL_QUESTIONS: { scope: Question; detail: Question } = {
  scope: { label: 'What kind of work do you need?', options: ['Repair', 'Replace', 'New installation', 'Not sure'] },
  detail: { label: 'Approximate scope', options: ['Small job', 'Larger project', 'Not sure'] },
};

export const GENERAL_GUIDE: Guide = {
  costFactors: [
    'The size of the job and how easy the work area is to reach.',
    'The materials you choose and how much preparation or removal is needed.',
    'Local labor rates, permits and the time of year.',
  ],
  savings: [
    'Ask whether a repair would solve the problem before you agree to a replacement.',
    'Give every contractor the same written scope, so you can compare the quotes line by line.',
    'If you have several small jobs, ask about doing them in one visit.',
  ],
  questions: [
    'What exactly is included in this price, and what is not?',
    'How do you price extra work if you find a problem?',
    'Who gets the permit, if one is needed?',
    'What does the warranty cover, and for how long?',
  ],
};

export const FINDER_SERVICES = [
  {
    slug: 'roofing',
    name: 'Roofing',
    popular: true,
    icon: 'M2 12 12 3l10 9M5 10v10h14V10M9 20v-7h6v7',
    scope: { label: 'What does your roof need?', options: ['Repair a problem', 'Replace the roof', 'Storm damage', 'Not sure'] },
    detail: { label: 'What is the main issue?', options: ['Leak', 'Age / wear', 'Missing shingles', 'Other / not sure'] },
    match: /\b(re-?)?roof(s|ing|er|ers)?\b|\bshingles?\b|\bhail\b/i,
    prefill: [
      { field: 'scope', when: /\b(hail|storm|hurricane|tornado|wind damage)\b/i, answer: 'Storm damage' },
      { field: 'scope', when: /\b(new|replac\w*)\b[^.]{0,20}\broof\b/i, answer: 'Replace the roof' },
      { field: 'scope', when: /\b(repair|fix|patch)\w*\b[^.]{0,20}\broof\b/i, answer: 'Repair a problem' },
      { field: 'detail', when: /\broof\w*\b[^.]{0,25}\bleak|\bleak\w*\b[^.]{0,12}\broof/i, answer: 'Leak' },
      { field: 'detail', when: /\bmissing\b[^.]{0,20}\bshingle/i, answer: 'Missing shingles' },
    ],
    guide: {
      costFactors: [
        'Roof size and slope. Roofers measure in squares of 100 square feet, and steep roofs take longer.',
        'The material, and how many old layers have to come off.',
        'Damaged decking or flashing, which is often found only after work starts.',
      ],
      savings: [
        'Have the roof inspected before choosing between repair and replacement. A leak can come from flashing alone.',
        'Agree on a price per sheet for replacement decking before work begins.',
        'If a storm caused the damage, take photos from the ground and check your policy before you sign with a roofer.',
      ],
      questions: [
        'Can you show me photos of the damage you found?',
        'Would a repair last, and for roughly how long?',
        'Are tear-off, flashing, disposal and permits in this price?',
        'What do the workmanship and manufacturer warranties cover?',
      ],
    },
  },
  {
    slug: 'windows',
    name: 'Windows',
    popular: true,
    icon: 'M4 3h16v18H4zM12 3v18M4 12h16',
    scope: { label: 'What are you planning?', options: ['Replace windows', 'Repair windows', 'Install new windows', 'Not sure'] },
    detail: { label: 'How many windows?', options: ['1–2', '3–5', '6–10', '11+', 'Not sure'] },
    match: /\bwindows?\b|\bwindow\s?panes?\b/i,
    prefill: [
      { field: 'scope', when: /\breplac\w*\b[^.]{0,30}\bwindows?\b/i, answer: 'Replace windows' },
      { field: 'scope', when: /\b(repair|fix)\w*\b[^.]{0,30}\bwindows?\b/i, answer: 'Repair windows' },
      { field: 'detail', when: /\b(1|one|2|two|a couple of)\b\s+(\w+\s+)?windows?\b/i, answer: '1–2' },
      { field: 'detail', when: /\b(3|three|4|four|5|five)\b\s+(\w+\s+)?windows\b/i, answer: '3–5' },
      { field: 'detail', when: /\b(6|six|7|seven|8|eight|9|nine|10|ten)\b\s+(\w+\s+)?windows\b/i, answer: '6–10' },
      { field: 'detail', when: /\b(1[1-9]|[2-9]\d)\b\s+(\w+\s+)?windows\b/i, answer: '11+' },
    ],
    guide: {
      costFactors: [
        'The number of windows, their size, and which floor they are on.',
        'Frame material and glass type.',
        'Whether the old frames can stay. Full-frame replacement takes more labor than an insert.',
      ],
      savings: [
        'Ask whether the existing frames can be kept.',
        'For fogged glass, a broken sash or worn hardware, ask for a repair price first.',
        'If the budget is tight, start with the windows in the worst condition.',
      ],
      questions: [
        'Is this an insert or a full-frame installation, and why?',
        'What are the U-factor and solar heat gain ratings of this window?',
        'Are trim, disposal and any frame repair in this price?',
        'Who handles warranty claims: you or the manufacturer?',
      ],
    },
  },
  {
    slug: 'bathroom',
    name: 'Bathroom',
    popular: true,
    icon: 'M3 13h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 13V6a3 3 0 0 1 6 0M9 7h6M7 20v2M17 20v2',
    scope: { label: 'What are you planning?', options: ['Full remodel', 'Tub-to-shower conversion', 'Partial update', 'Repair / not sure'] },
    detail: { label: 'Bathroom size', options: ['Small', 'Medium', 'Large', 'Not sure'] },
    match: /\bbath(room|rooms|tub|tubs|s)?\b|\bshowers?\b|\bvanity\b/i,
    prefill: [
      { field: 'scope', when: /\btub\b[^.]{0,20}\bshower\b|\bwalk-?\s?in shower\b/i, answer: 'Tub-to-shower conversion' },
      { field: 'scope', when: /\b(full|complete|whole)\b[^.]{0,20}\bbath(room)?\b/i, answer: 'Full remodel' },
      { field: 'detail', when: /\bsmall\b[^.]{0,12}\bbath(room)?\b/i, answer: 'Small' },
      { field: 'detail', when: /\b(large|big)\b[^.]{0,12}\bbath(room)?\b/i, answer: 'Large' },
    ],
    guide: {
      costFactors: [
        'Whether plumbing stays where it is or has to move.',
        'The amount of tile, and the type of shower, vanity and glass.',
        'Water damage behind walls or under the floor.',
      ],
      savings: [
        'Keep the toilet, shower and sink in their current places.',
        'Use ready-made vanities, and limit tile to the areas that get wet.',
        'Ask which parts can be refinished instead of replaced.',
      ],
      questions: [
        'What allowances for tile and fixtures are in this quote?',
        'How will the shower be waterproofed?',
        'How do you price a damaged subfloor or framing?',
        'Who arranges permits and inspections?',
      ],
    },
  },
  {
    slug: 'kitchen',
    name: 'Kitchen',
    popular: true,
    icon: 'M4 4h16v16H4zM4 10h16M8 7h.01M12 7h.01M16 7h.01M8 14h8v3H8z',
    scope: { label: 'What are you planning?', options: ['Full remodel', 'Cabinets / countertops', 'Partial update', 'Not sure'] },
    detail: { label: 'Project size', options: ['Small', 'Medium', 'Large', 'Not sure'] },
    match: /\bkitchens?\b|\bcabinets?\b|\bcounter\s?tops?\b/i,
    prefill: [{ field: 'scope', when: /\bcabinets?\b|\bcounter\s?tops?\b/i, answer: 'Cabinets / countertops' }],
    guide: {
      costFactors: [
        'Cabinets, which are often one of the largest items.',
        'Moving plumbing, gas, wiring or walls.',
        'Countertop material and the appliances you choose.',
      ],
      savings: [
        'If the cabinet boxes are sound, compare refacing or repainting with new cabinets.',
        'Keep the sink and range where they are.',
        'Have cabinets, countertops, appliances and labor priced separately.',
      ],
      questions: [
        'Are the cabinets stock, semi-custom or custom?',
        'What is the allowance for countertops and appliances?',
        'How long will the kitchen be out of use?',
        'What happens to the price if I change something later?',
      ],
    },
  },
  {
    slug: 'heating-cooling',
    name: 'Heating & cooling',
    popular: true,
    icon: 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3',
    scope: { label: 'What do you need?', options: ['Repair', 'Replace system', 'New installation', 'Not sure'] },
    detail: { label: 'What kind of system?', options: ['Heating', 'Cooling', 'Both', 'Not sure'] },
    match: /\bhvac\b|\bfurnaces?\b|\bair condition\w*|\ba\/?c\b|\bheat(ing| pumps?)\b|\bboilers?\b|\bthermostats?\b/i,
    prefill: [
      { field: 'detail', when: /\b(furnace|boiler)\b/i, answer: 'Heating' },
      { field: 'detail', when: /\bair condition\w*|\ba\/?c\b/i, answer: 'Cooling' },
      { field: 'detail', when: /\bheat pump\b/i, answer: 'Both' },
    ],
    guide: {
      costFactors: [
        'The type, size and efficiency of the equipment.',
        'The condition of existing ducts, wiring and gas lines.',
        'Whether one part has failed or the whole system is near the end of its life.',
      ],
      savings: [
        'Ask for the repair price and the replacement price side by side.',
        'Check whether your equipment is still under a parts warranty.',
        'Ask your utility whether it offers rebates before you buy.',
      ],
      questions: [
        'Will you do a load calculation to size the system?',
        'What failed, and can you show me?',
        'Do the ducts need sealing or repair?',
        'Are permits, removal and start-up testing in this price?',
      ],
    },
  },
  {
    slug: 'plumbing',
    name: 'Plumbing',
    popular: true,
    icon: 'M4 4h9v5h-2v3h4v-2h5v8h-5v-2H8a3 3 0 0 1-3-3V9H4z',
    scope: { label: 'What do you need?', options: ['Repair a leak', 'Replace a fixture', 'Other repair', 'Not sure'] },
    detail: { label: 'How widespread is the issue?', options: ['One fixture', 'Several areas', 'Not sure'] },
    match: /\bplumb\w*|\bpipes?\b|\bfaucets?\b|\btoilets?\b|\bdrains?\b|\bsewer\b/i,
    prefill: [{ field: 'scope', when: /\bleak\w*\b[^.]{0,15}\b(pipe|faucet|toilet|sink)|\b(pipe|faucet|toilet|sink)\w*\b[^.]{0,15}\bleak/i, answer: 'Repair a leak' }],
    guide: {
      costFactors: [
        'How easy the pipe or fixture is to reach.',
        'Whether walls, floors or a slab have to be opened.',
        'Emergency or after-hours visits.',
      ],
      savings: [
        'Ask for a diagnosis and a written price before you approve the work.',
        'If it is safe to wait, book during normal hours.',
        'Have several small repairs done in one visit.',
      ],
      questions: [
        'What is the cause, and will this repair fix it?',
        'Is the price flat or hourly, and is there a visit fee?',
        'Who repairs the wall or floor afterwards?',
        'What guarantee comes with the repair?',
      ],
    },
  },
  { slug: 'siding', name: 'Siding', match: /\bsiding\b/i },
  { slug: 'flooring', name: 'Flooring', match: /\bfloor(s|ing)?\b|\bcarpet\w*|\bhardwood\b/i },
  { slug: 'electrical', name: 'Electrical', match: /\belectric\w*|\bwiring\b|\boutlets?\b|\bbreakers?\b/i },
  { slug: 'doors', name: 'Doors', match: /(?<!garage )(?<!shower )\bdoors?\b/i },
  { slug: 'gutters', name: 'Gutters', match: /\bgutters?\b|\bdownspouts?\b/i },
  { slug: 'foundation', name: 'Foundation', match: /\bfoundations?\b|\bcrawl ?space\b/i },
  { slug: 'chimney-repair', name: 'Chimney repair', match: /\bchimneys?\b|\bmortar\b/i },
  { slug: 'solar', name: 'Solar', match: /\bsolar\b/i },
  { slug: 'insulation', name: 'Insulation', match: /\binsulat\w*/i },
  { slug: 'painting', name: 'Painting', match: /\b(re)?paint(ing|ed|er|ers)?\b/i },
  { slug: 'water-heaters', name: 'Water heaters', match: /\bwater heaters?\b|\bhot water\b/i },
  { slug: 'decks-patios', name: 'Decks & patios', match: /\bdecks?\b|\bpatios?\b|\bporch(es)?\b/i },
  { slug: 'garage-doors', name: 'Garage doors', match: /\bgarage doors?\b/i },
  { slug: 'landscaping', name: 'Landscaping', match: /\blandscap\w*|\byard\b|\blawn\b|\bfenc(e|es|ing)\b/i },
  { slug: 'accessibility', name: 'Accessibility', match: /\baccessib\w*|\bwheelchair\b|\bgrab bars?\b|\bramps?\b|\bstair ?lifts?\b/i },
  { slug: 'other', name: 'Other' },
] as const satisfies readonly FinderService[];

export type FinderServiceSlug = (typeof FINDER_SERVICES)[number]['slug'];

const LIST: readonly FinderService[] = FINDER_SERVICES;
export const SERVICE_SLUGS = LIST.map(s => s.slug);
export const POPULAR = LIST.filter(s => s.popular);
export const MORE = LIST.filter(s => !s.popular);

export function finderService(slug: string): FinderService | undefined {
  return LIST.find(s => s.slug === slug);
}

export function questionsFor(slug: string): { scope: Question; detail: Question } {
  const s = finderService(slug);
  return { scope: s?.scope ?? GENERAL_QUESTIONS.scope, detail: s?.detail ?? GENERAL_QUESTIONS.detail };
}

/** Every service mentioned in the visitor's own words, in the order they appear. */
export function detectServices(text: string): string[] {
  return LIST.map(s => ({ slug: s.slug, at: s.match ? text.search(s.match) : -1 }))
    .filter(x => x.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map(x => x.slug);
}

/** Answers the visitor has already given in their own words. */
export function prefillAnswers(slug: string, text: string): { scope?: string; detail?: string } {
  const out: { scope?: string; detail?: string } = {};
  for (const rule of finderService(slug)?.prefill ?? []) {
    if (!out[rule.field] && rule.when.test(text)) out[rule.field] = rule.answer;
  }
  return out;
}

export const TIMELINES = ['As soon as possible', 'Within 3 months', 'More than 3 months', 'Just researching'];

export const HAZARD = /gas (smell|leak)|smell(s|ing)? (of )?gas|spark(s|ing) (wires?|outlets?)|active flooding|collaps(e|ed|ing)|carbon monoxide/i;
