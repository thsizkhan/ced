import type { Metadata } from 'next';
import BeaconLink from '@/components/BeaconLink';
import FinderBand from '@/components/FinderBand';
import ServiceIcon from '@/components/ServiceIcon';

export const metadata: Metadata = {
  title: { absolute: 'TrueQuote Homes: Compare Quotes and Plan Your Home Project' },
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
    <div className="site">
      <section className="hero">
        <div className="wrap">
          <span className="kicker">Free · No obligation · Homeowners only</span>
          <h1>Never accept the first quote. <em>Compare three.</em></h1>
          <p className="lead">
            Quotes for the same job can vary widely. Tell us what your home needs and get up to 3 competing quotes from local pros.
          </p>
          <h2>What does your home need?</h2>
          <div className="quote-tiles">
            {TILES.map(t => (
              <BeaconLink key={t.service} service={t.service} className="quote-tile">
                <ServiceIcon name={t.service} />
                {t.label}
                <span className="go">Get quotes →</span>
              </BeaconLink>
            ))}
          </div>
          <p className="assure">Takes about a minute · A few quick questions about your home · Local pros respond with competing quotes</p>
        </div>
      </section>

      <div className="block alt">
        <div className="wrap">
          <FinderBand title="Not ready for quotes? Start with a plan." from="home" />
        </div>
      </div>

      <section className="block">
        <div className="wrap grid grid-3">
          <div className="step"><span className="num">1</span><div><h3>Pick your project</h3><p>Roof, windows, bath, or any of 17 home services.</p></div></div>
          <div className="step"><span className="num">2</span><div><h3>Answer a few questions</h3><p>About a minute. Where you are, what the job is, when you want it done.</p></div></div>
          <div className="step"><span className="num">3</span><div><h3>Compare and choose</h3><p>Local pros send competing quotes. You pick, or walk away. No obligation.</p></div></div>
        </div>
      </section>

      <section className="block alt">
        <div className="narrow" style={{ textAlign: 'center' }}>
          <h2>The spread between quotes will surprise you</h2>
          <p className="lead" style={{ margin: '0 auto' }}>
            Two contractors, same job, same materials, and quotes can differ by a surprising amount. The only way to know? Compare before you sign.
          </p>
        </div>
      </section>
    </div>
  );
}
