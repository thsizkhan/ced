import type { City } from './cities';
import type { Service, Faq } from './services';
import { estimate, defaultInputs, formatUsd } from './estimate';

export function cityServiceNote(city: City, s: Service): string {
  return s.beacon === 'roofing' ? city.roofing : s.beacon === 'bathroom' ? city.bathroom : city.windows;
}

export function cityRange(city: City, s: Service): { low: number; high: number } {
  const e = estimate(s.slug, defaultInputs(s.slug), city.costFactor);
  return { low: e.low, high: e.high };
}

export function vsNational(city: City): string {
  const pct = Math.round((city.costFactor - 1) * 100);
  if (Math.abs(pct) <= 2) return 'about the same as the national average';
  return pct > 0 ? `about ${pct}% above the national average` : `about ${Math.abs(pct)}% below the national average`;
}

const BEST_TIME: Record<Service['beacon'], (c: City) => string> = {
  roofing: c =>
    c.climate.includes('freeze')
      ? `Late spring through early fall is the main roofing season in ${c.name}, because shingles need mild temperatures to seal. Book early: crews fill up after spring storms.`
      : c.climate.includes('hurricane')
        ? `Roofers in ${c.name} work year-round, but schedules fill up during and after hurricane season (June to November). Late winter and spring are often the easiest times to book.`
        : `Roofers in ${c.name} can work most of the year. Demand spikes after spring hail storms, so fall and winter often bring shorter waits and more room to negotiate.`,
  bathroom: c =>
    `Bathroom remodels are indoor work, so you can do them any time of year in ${c.name}. Remodelers are often busiest in spring and before the holidays; booking in late winter or summer can mean faster start dates.`,
  windows: c =>
    c.climate.includes('freeze')
      ? `In ${c.name}, spring and fall are ideal for window replacement. Installers can work in winter by doing one opening at a time, which some homeowners prefer because off-season pricing can be better.`
      : `Windows can be installed year-round in ${c.name}. Ordering in late winter means new glass is in before the hottest months. Custom windows often take 4 to 10 weeks to arrive.`,
};

export function cityFaqs(city: City, s: Service): Faq[] {
  const r = cityRange(city, s);
  const where = `${city.name}, ${city.stateCode}`;
  const faqs: Faq[] = [
    {
      q: `How much does ${s.noun} cost in ${city.name}?`,
      a: `For a typical project, homeowners in ${where} can expect roughly ${formatUsd(r.low)} to ${formatUsd(r.high)}. Local labor and material costs run ${vsNational(city)}. Use the calculator on this page for a range based on your own home.`,
    },
    {
      q: `Do I need a permit for ${s.noun} in ${city.name}?`,
      a: `Most ${s.beacon === 'bathroom' ? 'bathroom remodels that touch plumbing or electrical work' : s.beacon === 'roofing' ? 'roof replacements' : 'window replacements that change the opening size or are in regulated areas'} in the ${city.name} area need a permit from your city or county building department. A licensed or registered contractor normally pulls it for you. Ask who is responsible before you sign, and make sure the permit cost is in the quote.`,
    },
    { q: `When is the best time for ${s.noun} in ${city.name}?`, a: BEST_TIME[s.beacon](city) },
    {
      q: `How do I find a good ${s.beacon === 'roofing' ? 'roofer' : s.beacon === 'bathroom' ? 'bathroom remodeler' : 'window installer'} in ${city.name}?`,
      a: `Get at least three written quotes for the same scope, check each company’s license or registration with ${city.state} and your city, confirm liability and workers’ comp insurance, and read recent local reviews. Be cautious of anyone who asks for a large deposit up front or pressures you to sign the same day.`,
    },
  ];
  if (s.beacon === 'roofing' && (city.climate.includes('hail') || city.climate.includes('hurricane'))) {
    faqs.push({
      q: `Will insurance cover my roof after storm damage in ${city.name}?`,
      a: `If hail or wind damaged your roof, your homeowners policy may cover replacement minus your deductible. ${city.name} sees frequent ${city.climate.includes('hurricane') ? 'tropical storms' : 'hail'}, so document the damage with photos, call your insurer before signing a contract, and be wary of door-to-door “storm chasers.”`,
    });
  }
  return faqs;
}
