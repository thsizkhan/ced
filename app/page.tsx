import type { Metadata } from 'next';
import Link from 'next/link';
import BeaconLink from '@/components/BeaconLink';
import ServiceIcon from '@/components/ServiceIcon';
import QuoteBand from '@/components/QuoteBand';
import { SERVICE_LIST } from '@/lib/services';
import { CITIES } from '@/lib/cities';
import { formatUsd } from '@/lib/estimate';
import { DISCLOSURE } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'TrueQuote Homes: Home Improvement Costs & Free Local Quotes' },
  alternates: { canonical: '/' },
};

const TILES = [
  { service: 'roofing', label: 'Roofing' },
  { service: 'windows', label: 'Windows' },
  { service: 'bathroom', label: 'Bathroom' },
  { service: 'other', label: 'Something else' },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <span className="kicker">Free · No obligation · Homeowners only</span>
          <h1>Never accept the first quote. <span className="hl">Compare three.</span></h1>
          <p className="lead">
            Quotes for the same job can vary widely. See what your project should cost with our free calculators,
            then get up to 3 competing quotes from local pros.
          </p>
          <div className="q" style={{ fontWeight: 700 }}>What does your home need?</div>
          <div className="tiles">
            {TILES.map(t => (
              <BeaconLink key={t.service} service={t.service} className="tile">
                <ServiceIcon name={t.service} />
                {t.label}
                <span className="go">Get quotes →</span>
              </BeaconLink>
            ))}
          </div>
          <p className="assure">Takes about a minute · A few quick questions about your home · Local pros respond with competing quotes</p>
        </div>
      </section>

      <section className="block alt">
        <div className="wrap">
          <h2>Know the fair price before you call anyone</h2>
          <p className="section-sub">
            Our calculators use 2026 installed-cost ranges and local labor rates. You get a price range right away, and a
            full line-by-line breakdown if you want it.
          </p>
          <div className="grid grid-3">
            {SERVICE_LIST.map(s => (
              <Link key={s.slug} href={`/${s.slug}/cost-calculator`} className="card">
                <h3>{s.calculatorTitle}</h3>
                <div className="price">{formatUsd(s.nationalLow)} – {formatUsd(s.nationalHigh)}</div>
                <p>{s.nationalNote}</p>
                <span className="more">Calculate my cost →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <h2>How TrueQuote Homes works</h2>
          <div className="steps" style={{ marginTop: 18 }}>
            <div className="step"><span className="num">1</span><div><h3>Check the price</h3><p>Use a free calculator to see a realistic range for your home and area.</p></div></div>
            <div className="step"><span className="num">2</span><div><h3>Answer a few questions</h3><p>About a minute. Where you are, what the job is, and when you want it done.</p></div></div>
            <div className="step"><span className="num">3</span><div><h3>Compare and choose</h3><p>Local pros send competing quotes. You pick one, or walk away. No obligation.</p></div></div>
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="wrap">
          <h2>Cost guides by service</h2>
          <div className="grid grid-3" style={{ marginTop: 16 }}>
            {SERVICE_LIST.map(s => (
              <Link key={s.slug} href={`/${s.slug}`} className="card">
                <h3>{s.name}</h3>
                <p>{s.intro.split('. ')[0]}.</p>
                <span className="more">Read the {s.shortName.toLowerCase()} guide →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <h2>Local prices in {CITIES.length} metro areas</h2>
          <p className="section-sub">Labor rates, permits and climate change what a project costs. Pick your area for local ranges.</p>
          <div className="city-links">
            {CITIES.map(c => (
              <Link key={c.slug} href={`/roofing/${c.slug}`}>{c.name}, {c.stateCode}</Link>
            ))}
          </div>
          <p style={{ marginTop: 14 }}><Link href="/locations">See all services by city →</Link></p>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <QuoteBand
            service="other"
            title="The spread between quotes will surprise you"
            body="Two contractors, same job, same materials, and quotes can differ by a surprising amount. The only way to know is to compare before you sign."
            button="Get free quotes →"
          />
        </div>
      </section>
      <p className="wrap disclosure" style={{ textAlign: 'center', marginBottom: 10 }}>{DISCLOSURE}</p>
    </>
  );
}
