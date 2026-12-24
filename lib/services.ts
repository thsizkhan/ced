// Service landing pages. One entry per page. No prices here: a figure is only
// published once it has a recorded source.
import type { FinderServiceSlug } from './finder/services';

export type ServiceSlug = 'roofing' | 'bathroom-remodeling' | 'window-replacement';
export type Faq = { q: string; a: string };

export type Service = {
  slug: ServiceSlug;
  /** Service preselected when this page opens the Finder. */
  finder: FinderServiceSlug;
  /** sub2 value sent to Beacon. Must stay roofing | bathroom | windows. */
  beacon: 'roofing' | 'bathroom' | 'windows';
  name: string;
  shortName: string;
  noun: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  costDrivers: { title: string; body: string }[];
  checklist: string[];
  signs: string[];
  faqs: Faq[];
};

export const SERVICES: Record<ServiceSlug, Service> = {
  roofing: {
    slug: 'roofing',
    finder: 'roofing',
    beacon: 'roofing',
    name: 'Roof Repair and Replacement',
    shortName: 'Roofing',
    noun: 'roofing',
    metaTitle: 'Roof Repair or Replacement: What Drives the Cost',
    metaDescription:
      'What changes the cost of a roof repair or replacement, how to tell which one you need, and what to ask roofers before you sign. Get a free project report.',
    h1: 'Plan your roof repair or replacement',
    intro:
      'What you pay for a roof depends mostly on its size and slope, the material, and what the crew finds under the old shingles. Know those before you compare quotes, and it is much easier to spot a missing item or an inflated price.',
    costDrivers: [
      { title: 'Roof size in “squares”', body: 'Roofers price by the square, which is 100 square feet of roof surface. Slope and overhangs make the roof larger than the floor area of the house.' },
      { title: 'Material', body: 'Architectural asphalt shingles usually cost less up front than standing-seam metal, slate or tile. Heavy materials such as slate and tile may also need a stronger roof structure.' },
      { title: 'Slope and access', body: 'Steep or tall roofs need more safety equipment and take longer, which adds labor.' },
      { title: 'Tear-off and decking', body: 'Each old layer has to be removed and hauled away. Rotted decking is often found only after tear-off, so agree on a price per sheet in advance.' },
      { title: 'Permits and code', body: 'Many places require a permit. Coastal, snowy and hail-prone areas can have extra rules for fasteners, underlayment or shingles.' },
    ],
    checklist: [
      'Ask for written quotes that list the same material, underlayment and tear-off.',
      'Ask how replacement decking is priced, so a surprise does not double the bill.',
      'Confirm liability and workers’ compensation insurance, and a license where your state requires one.',
      'Get the manufacturer warranty and the workmanship warranty in writing.',
      'If a storm caused the damage, take photos and talk to your insurer before you sign anything.',
    ],
    signs: ['Shingles are curling, cracked or missing', 'Granules are collecting in the gutters', 'There are stains or daylight in the attic', 'Leaks return after repairs', 'There was recent hail or wind damage'],
    faqs: [
      { q: 'Should I repair or replace my roof?', a: 'A repair often makes sense when the damage is limited to one area and the rest of the roof is sound. Widespread wear, repeated leaks or damaged decking point toward replacement. Ask for an inspection with photos before you decide.' },
      { q: 'Will homeowners insurance pay for a new roof?', a: 'Policies commonly cover sudden damage such as wind or hail, minus the deductible, and commonly exclude wear and age. Some pay only the depreciated value of an older roof. Check your own policy before you file a claim.' },
      { q: 'Can new shingles go over the old ones?', a: 'Some local codes allow one extra layer. It saves the tear-off, but it adds weight, hides any deck damage and can affect the warranty.' },
      { q: 'Why do roofing quotes vary so much?', a: 'Roofers price labor, overhead and warranties differently, and some leave out items such as decking, flashing or permits. Comparing quotes for the same written scope makes the differences visible.' },
    ],
  },
  'bathroom-remodeling': {
    slug: 'bathroom-remodeling',
    finder: 'bathroom',
    beacon: 'bathroom',
    name: 'Bathroom Remodeling',
    shortName: 'Bathroom',
    noun: 'bathroom remodeling',
    metaTitle: 'Bathroom Remodeling: What Drives the Cost and Where to Save',
    metaDescription:
      'What changes the cost of a bathroom remodel, which choices save money, and what to ask remodelers before you sign. Get a free personalized project report.',
    h1: 'Plan your bathroom remodel',
    intro:
      'Layout is the first big cost decision in a bathroom. Keeping the toilet, shower and sink where they are avoids moving plumbing. After that, tile, fixtures and hidden water damage make the most difference.',
    costDrivers: [
      { title: 'Size of the room', body: 'Cost grows with tile area and the number of fixtures, though small bathrooms still need the same trades.' },
      { title: 'Scope', body: 'Replacing a vanity, toilet and lighting is a much smaller job than taking the room back to the studs.' },
      { title: 'Moving plumbing', body: 'Moving a drain means opening the floor, and on a concrete slab it means cutting into the slab.' },
      { title: 'Tub-to-shower conversions', body: 'The price depends on the shower type, the glass, the tile and whether the drain has to move.' },
      { title: 'Hidden damage and permits', body: 'Water damage under old tile or flooring is a common surprise. Plumbing and electrical work often needs a permit.' },
    ],
    checklist: [
      'List your must-haves first: layout, shower or tub, vanity size and storage.',
      'Ask for an itemized quote that shows the allowances for tile and fixtures.',
      'Ask how surprises such as a rotted subfloor are priced.',
      'Confirm who pulls the permits and arranges inspections.',
      'Get the schedule and payment stages in writing.',
    ],
    signs: ['Tile is cracked or loose, or grout keeps failing', 'The floor feels soft near the tub or toilet', 'Mold keeps coming back', 'You need a safer, step-in shower', 'The layout or storage no longer works'],
    faqs: [
      { q: 'How can I lower the cost of a bathroom remodel?', a: 'Keep the existing layout, choose a ready-made vanity, and limit tile to the areas that get wet. Then compare quotes for the same written scope.' },
      { q: 'What usually costs the most in a bathroom remodel?', a: 'Labor is often the largest share because several trades work in a small space. Custom tile showers, glass and moved plumbing also add a lot.' },
      { q: 'Should I keep a bathtub?', a: 'A walk-in shower is easier to use and often safer. Many homeowners keep at least one tub in the house for children or for a future sale.' },
      { q: 'Do I need a permit?', a: 'Cosmetic changes often do not need one. New plumbing, wiring or walls often do. Your local building department can confirm it.' },
    ],
  },
  'window-replacement': {
    slug: 'window-replacement',
    finder: 'windows',
    beacon: 'windows',
    name: 'Window Replacement',
    shortName: 'Windows',
    noun: 'window',
    metaTitle: 'Window Replacement: What Drives the Cost and Where to Save',
    metaDescription:
      'What changes the cost of replacement windows, when a repair is enough, and what to ask installers before you sign. Get a free personalized project report.',
    h1: 'Plan your window replacement',
    intro:
      'The cost of new windows depends on how many you need, the frame material, the glass, and whether the old frames can stay. If the frames are sound, an insert replacement usually costs less than a full-frame one.',
    costDrivers: [
      { title: 'Frame material', body: 'Vinyl usually costs the least and needs little care. Fiberglass, composite and wood generally cost more.' },
      { title: 'Window style', body: 'Double-hung and sliding windows are usually simpler to buy and fit than casement, bay or bow windows.' },
      { title: 'Insert or full-frame', body: 'An insert fits inside the existing frame. Full-frame replacement removes everything and is needed when the frame is rotted.' },
      { title: 'Glass package', body: 'Triple-pane, laminated and impact-rated glass add cost. Some coastal areas require impact protection.' },
      { title: 'Number of windows and access', body: 'Larger orders often lower the price per window. Upper floors and oversized openings add labor.' },
    ],
    checklist: [
      'Compare quotes for the same material, style and glass. Check the U-factor and solar heat gain ratings.',
      'Ask whether each window is an insert or a full-frame installation, and why.',
      'Ask whether broken glass, a sash or hardware can be repaired instead.',
      'Ask about lead-safe work practices if your home was built before 1978.',
      'Compare the total installed price, not the size of the discount.',
    ],
    signs: ['You feel drafts near closed windows', 'There is fog between the panes', 'Windows stick or will not lock', 'Frames are soft or rotted', 'Outside noise has become a problem'],
    faqs: [
      { q: 'Can I repair a window instead of replacing it?', a: 'Often, yes. Broken glass, worn hardware, a damaged sash and failed weatherstripping can sometimes be fixed on their own. Rot in the frame is a stronger reason to replace.' },
      { q: 'Is it cheaper to replace all the windows at once?', a: 'The price per window is often lower on a larger order because setup and travel are shared. If the budget is tight, start with the windows in the worst condition.' },
      { q: 'Is vinyl or fiberglass better?', a: 'Vinyl usually costs less and suits many homes. Fiberglass is stiffer and expands less with temperature, and it usually costs more.' },
      { q: 'Will new windows pay for themselves in energy savings?', a: 'Replacing old single-pane windows can cut heating and cooling use, but energy savings alone may take many years to cover the cost. Comfort, noise and condition matter too.' },
    ],
  },
};

export const SERVICE_LIST: Service[] = Object.values(SERVICES);

export function getService(slug: string): Service | null {
  return (SERVICES as Record<string, Service>)[slug] ?? null;
}
