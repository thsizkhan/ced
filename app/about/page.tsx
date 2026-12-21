import type { Metadata } from 'next';
import Breadcrumbs from '@/components/Breadcrumbs';
import { CONTACT_EMAIL, DISCLOSURE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About TrueQuote Homes',
  description: 'TrueQuote Homes helps US homeowners understand fair prices for home improvement projects and compare quotes from local pros.',
  alternates: { canonical: '/about' },
};

export default function About() {
  return (
    <section className="page-hero">
      <div className="narrow prose">
        <Breadcrumbs items={[{ name: 'About', path: '/about' }]} />
        <h1>About TrueQuote Homes</h1>
        <p>
          TrueQuote Homes exists for one reason: homeowners overpay when they accept the first quote. Two contractors can
          quote the same roof, bathroom or set of windows thousands of dollars apart. We publish clear cost ranges and free
          calculators so you know what a fair price looks like, then help you compare quotes from local pros.
        </p>
        <h2>How we estimate costs</h2>
        <p>
          Our ranges come from published 2026 installed-cost data for each material and option, adjusted with local
          construction cost factors for each metro area. We review them regularly. They are planning ranges, not bids. Your
          contractor’s price depends on an inspection of your home.
        </p>
        <h2>How we make money</h2>
        <p>{DISCLOSURE} This never changes the cost estimates we publish.</p>
        <h2>Contact</h2>
        <p>Questions, corrections or privacy requests: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </div>
    </section>
  );
}
