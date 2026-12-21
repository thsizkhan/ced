// Service hubs. One entry per service: hub page copy, FAQ, and the Beacon sub2 value.

export type ServiceSlug = 'roofing' | 'bathroom-remodeling' | 'window-replacement';

export type Faq = { q: string; a: string };

export type Service = {
  slug: ServiceSlug;
  /** sub2 value sent to Beacon. Must stay roofing | bathroom | windows. */
  beacon: 'roofing' | 'bathroom' | 'windows';
  name: string;
  shortName: string;
  noun: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  /** National typical installed range, used in copy and schema. */
  nationalLow: number;
  nationalHigh: number;
  nationalNote: string;
  costDrivers: { title: string; body: string }[];
  checklist: string[];
  signs: string[];
  faqs: Faq[];
  calculatorTitle: string;
  calculatorDescription: string;
};

export const SERVICES: Record<ServiceSlug, Service> = {
  roofing: {
    slug: 'roofing',
    beacon: 'roofing',
    name: 'Roof Replacement',
    shortName: 'Roofing',
    noun: 'roof',
    metaTitle: 'Roof Replacement Cost (2026): Prices, Calculator & Free Quotes',
    metaDescription:
      'What a new roof costs in 2026 by material and home size, what drives the price, and a free calculator. Compare quotes from local roofers before you sign.',
    h1: 'Roof Replacement Cost and Free Quotes',
    intro:
      'Most homeowners pay between $10,000 and $25,000 to replace an architectural asphalt shingle roof, and much more for metal or tile. The price depends on roof size, pitch, material and how many old layers have to come off. Use the calculator for a quick range, then compare written quotes from local roofers.',
    nationalLow: 10000,
    nationalHigh: 25000,
    nationalNote: 'Typical installed price for an architectural shingle roof on a 1,800 to 2,500 sq ft home.',
    costDrivers: [
      {
        title: 'Roof size in “squares”',
        body: 'Roofers price by the square (100 sq ft of roof surface). A 2,000 sq ft one-story home usually has 22 to 28 squares once pitch and overhangs are counted.',
      },
      {
        title: 'Material',
        body: 'Architectural asphalt shingles are the most common choice. Standing-seam metal costs about twice as much but can last 40 to 70 years. Concrete and clay tile need a stronger deck and cost the most.',
      },
      {
        title: 'Pitch and access',
        body: 'Steep roofs (steeper than 8/12) need extra safety gear and slow the crew down, adding 15% to 30%. Two- and three-story homes add a little more.',
      },
      {
        title: 'Tear-off and decking',
        body: 'Removing each layer of old shingles adds roughly $1 to $2 per sq ft. Rotted plywood decking is replaced at about $70 to $120 per sheet, and you usually only find out after tear-off.',
      },
      {
        title: 'Permits and code upgrades',
        body: 'Most cities require a re-roofing permit ($150 to $1,000). Coastal and hail-prone areas may require impact-rated shingles, ice-and-water shield or extra fasteners.',
      },
    ],
    checklist: [
      'Get at least three written quotes that list the same material, underlayment and number of tear-off layers.',
      'Ask how decking replacement is priced (per sheet) so a surprise does not double the bill.',
      'Confirm the roofer is licensed (where your state requires it) and carries liability and workers’ comp insurance.',
      'Ask for both the manufacturer warranty and the roofer’s workmanship warranty in writing.',
      'If storm damage is involved, call your insurer before you sign anything.',
    ],
    signs: [
      'Shingles are curling, cracking or missing',
      'Granules collecting in gutters',
      'Daylight or stains in the attic',
      'The roof is 20+ years old (asphalt)',
      'Recent hail or wind damage',
    ],
    faqs: [
      {
        q: 'How much does a new roof cost in 2026?',
        a: 'For an average home, an architectural asphalt shingle roof usually costs $10,000 to $25,000 installed. Metal roofs typically run $20,000 to $45,000 and tile roofs $25,000 to $60,000 or more. Your price depends on roof size, pitch, material, tear-off and local labor rates.',
      },
      {
        q: 'How long does a roof replacement take?',
        a: 'Most asphalt shingle roofs are replaced in one to three days. Metal and tile roofs, and homes with extensive decking repairs, can take a week or more.',
      },
      {
        q: 'Will homeowners insurance pay for a new roof?',
        a: 'Insurance usually covers sudden damage such as hail or wind, minus your deductible. It does not cover wear and tear on an old roof. Many policies pay only depreciated value on older roofs, so check your policy before filing a claim.',
      },
      {
        q: 'Can I put new shingles over the old ones?',
        a: 'Many codes allow one overlay layer, which saves on tear-off. But it adds weight, hides deck damage, can shorten the life of the new shingles and may affect the warranty. Most roofers recommend a full tear-off.',
      },
      {
        q: 'Why do roofing quotes vary so much?',
        a: 'Roofers price overhead, crew size, materials and warranty differently, and some leave out items like decking, drip edge or permits. Comparing three quotes for the same scope is the easiest way to spot an overpriced bid.',
      },
    ],
    calculatorTitle: 'Roof Replacement Cost Calculator',
    calculatorDescription:
      'Estimate what a new roof costs based on your home size, stories, roof pitch, material and tear-off. Get a quick price range, then unlock a line-by-line breakdown.',
  },
  'bathroom-remodeling': {
    slug: 'bathroom-remodeling',
    beacon: 'bathroom',
    name: 'Bathroom Remodeling',
    shortName: 'Bathroom',
    noun: 'bathroom remodel',
    metaTitle: 'Bathroom Remodel Cost (2026): Prices, Calculator & Free Quotes',
    metaDescription:
      'What a bathroom remodel costs in 2026 for a half bath, a full bath or a primary suite, plus a free cost calculator. Compare quotes from local remodelers.',
    h1: 'Bathroom Remodel Cost and Free Quotes',
    intro:
      'A typical full-bathroom remodel costs $12,000 to $30,000. A cosmetic refresh of a small bath can come in under $10,000, while a large primary bath with custom tile and moved plumbing can pass $60,000. Use the calculator for a quick range, then compare quotes from local remodelers.',
    nationalLow: 12000,
    nationalHigh: 30000,
    nationalNote: 'Typical price for a mid-range remodel of a 40 to 60 sq ft full bathroom.',
    costDrivers: [
      {
        title: 'Size of the room',
        body: 'A half bath is 20 to 30 sq ft, a standard full bath 40 to 60 sq ft and a primary bath 100 sq ft or more. Cost grows with tile area and fixture count.',
      },
      {
        title: 'Scope: refresh, mid-range or upscale',
        body: 'A refresh swaps the vanity, toilet, lighting and paint. A mid-range remodel adds a new tub or tiled shower and flooring. Upscale means custom tile, frameless glass, heated floors and premium fixtures.',
      },
      {
        title: 'Moving plumbing',
        body: 'Keeping the toilet, shower and sink where they are is the biggest money saver. Moving a drain can add $2,000 to $8,000, especially on a slab foundation.',
      },
      {
        title: 'Tub-to-shower conversion',
        body: 'Replacing a tub with a walk-in shower usually adds $3,000 to $9,000 depending on tile, glass and whether the drain moves.',
      },
      {
        title: 'Hidden damage and permits',
        body: 'Water-damaged subfloor or framing is common in older baths. Electrical and plumbing work usually needs a permit.',
      },
    ],
    checklist: [
      'Decide your must-haves first: layout, shower or tub, vanity size, storage.',
      'Ask each remodeler for an itemized quote with allowances for tile and fixtures.',
      'Check how they handle surprises such as rotted subfloor, and the hourly or per-item rate for that work.',
      'Confirm who pulls the permits and who handles the plumbing and electrical inspections.',
      'Get a written schedule. Most full remodels take 3 to 6 weeks.',
    ],
    signs: [
      'Cracked or loose tile, failing grout',
      'Soft floor near the tub or toilet',
      'Mold that keeps coming back',
      'You need a step-in shower for safety',
      'Dated layout or not enough storage',
    ],
    faqs: [
      {
        q: 'How much does a bathroom remodel cost in 2026?',
        a: 'A mid-range remodel of a standard full bath usually costs $12,000 to $30,000. Small cosmetic updates can cost $5,000 to $12,000, and upscale primary bathrooms often run $35,000 to $80,000 or more.',
      },
      {
        q: 'What is the most expensive part of a bathroom remodel?',
        a: 'Labor is usually the largest share, around 40% to 60% of the total. Among materials, tile showers, custom vanities and glass enclosures cost the most. Moving plumbing is the most expensive change to the layout.',
      },
      {
        q: 'How long does a bathroom remodel take?',
        a: 'A small refresh can be done in one to two weeks. A full gut remodel typically takes three to six weeks, longer if custom items are on back order.',
      },
      {
        q: 'Is a walk-in shower conversion worth it?',
        a: 'For many homeowners, yes, especially for safety and accessibility. Keep at least one bathtub in the home if you have young children or plan to sell to families.',
      },
      {
        q: 'How can I lower the cost of my bathroom remodel?',
        a: 'Keep the existing layout, choose ready-made vanities and porcelain tile, and limit tile to wet areas. Compare at least three quotes for the same scope.',
      },
    ],
    calculatorTitle: 'Bathroom Remodel Cost Calculator',
    calculatorDescription:
      'Estimate your bathroom remodel by size, finish level and upgrades like a walk-in shower or moved plumbing. Get a quick range, then unlock a line-by-line breakdown.',
  },
  'window-replacement': {
    slug: 'window-replacement',
    beacon: 'windows',
    name: 'Window Replacement',
    shortName: 'Windows',
    noun: 'window replacement',
    metaTitle: 'Window Replacement Cost (2026): Price per Window, Calculator & Quotes',
    metaDescription:
      'What replacement windows cost per window in 2026 by material and style, what affects the price, and a free calculator. Compare quotes from local installers.',
    h1: 'Window Replacement Cost and Free Quotes',
    intro:
      'Replacement windows usually cost $600 to $1,500 per window installed, so a 10-window project often lands between $6,000 and $13,000. Material, style, glass package and whether the whole frame is replaced all move the price. Use the calculator for a quick range, then compare quotes from local installers.',
    nationalLow: 6000,
    nationalHigh: 13000,
    nationalNote: 'Typical installed price for 10 standard-size double-hung vinyl or fiberglass windows.',
    costDrivers: [
      {
        title: 'Frame material',
        body: 'Vinyl is the most affordable and low-maintenance. Fiberglass and composite cost more but are stronger and more stable. Wood looks best and costs the most to buy and maintain.',
      },
      {
        title: 'Window style',
        body: 'Double-hung and sliders are the least expensive. Casement and awning windows cost more because of their hardware. Bay and bow windows are priced as small projects of their own.',
      },
      {
        title: 'Insert vs. full-frame',
        body: 'An insert (pocket) replacement fits inside the existing frame and is cheapest. Full-frame replacement removes everything down to the studs and is needed when the frame is rotted. It adds roughly 25% to 40%.',
      },
      {
        title: 'Glass package',
        body: 'Double-pane low-E glass is standard. Triple-pane, impact-rated (hurricane) or laminated glass adds cost but can be required by code in coastal areas.',
      },
      {
        title: 'Number of windows and access',
        body: 'Larger orders usually get a lower per-window price. Second-story and oversized windows add labor.',
      },
    ],
    checklist: [
      'Compare quotes for the same material, style and glass package (look at the U-factor and SHGC ratings).',
      'Ask whether the quote is for insert or full-frame installation, and why.',
      'Check that the installer is certified by the window manufacturer, which can matter for the warranty.',
      'Ask about lead-safe practices if your home was built before 1978.',
      'Be wary of “buy one get one” prices built on an inflated list price. Compare the total installed cost.',
    ],
    signs: [
      'Drafts or cold spots near windows',
      'Fog or condensation between panes',
      'Windows that stick or will not lock',
      'Soft or rotted frames',
      'Rising heating and cooling bills',
    ],
    faqs: [
      {
        q: 'How much does it cost to replace a window in 2026?',
        a: 'Most replacement windows cost $600 to $1,500 each installed. Vinyl double-hung windows sit at the lower end, while fiberglass, wood, large picture windows and impact-rated glass cost more. Bay and bow windows often cost $3,000 to $8,000 each.',
      },
      {
        q: 'Is it cheaper to replace all windows at once?',
        a: 'Usually, yes. Installers spread setup and travel costs over more windows, so the per-window price drops on larger orders. Many homeowners replace the worst side of the house first if budget is tight.',
      },
      {
        q: 'Vinyl or fiberglass windows: which is better?',
        a: 'Vinyl costs less and works well in most climates. Fiberglass costs roughly 20% to 40% more but expands less in heat, comes in darker colors and tends to last longer.',
      },
      {
        q: 'How long does window replacement take?',
        a: 'An experienced crew can install 8 to 15 insert windows in a day. Full-frame installs take longer. Custom windows often take 4 to 10 weeks to arrive after you order.',
      },
      {
        q: 'Do new windows lower energy bills?',
        a: 'Replacing old single-pane windows with ENERGY STAR rated windows can noticeably reduce heating and cooling costs, but the savings alone rarely pay back the full cost quickly. Comfort, noise and resale are part of the value.',
      },
    ],
    calculatorTitle: 'Window Replacement Cost Calculator',
    calculatorDescription:
      'Estimate your window replacement cost by number of windows, material, style, glass and installation type. Get a quick range, then unlock a line-by-line breakdown.',
  },
};

export const SERVICE_LIST: Service[] = Object.values(SERVICES);

export function getService(slug: string): Service | null {
  return (SERVICES as Record<string, Service>)[slug] ?? null;
}
