import type { Metadata } from 'next';
import Breadcrumbs from '@/components/Breadcrumbs';
import { CONTACT_EMAIL, DISCLOSURE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About TrueQuote Homes',
  description: 'TrueQuote Homes helps US homeowners plan home improvement projects, understand what drives the cost and compare quotes.',
  alternates: { canonical: '/about' },
};

export default function About() {
  return (
    <section className="site page-hero">
      <div className="narrow legal">
        <Breadcrumbs items={[{ name: 'About', path: '/about' }]} />
        <h1>About TrueQuote Homes</h1>
        <p>
          Two contractors can quote very different prices for the same job. We help US homeowners understand why: what drives
          the cost, where money is often wasted, and what to ask before signing.
        </p>
        <h2>The Home Improvement Finder</h2>
        <p>
          The Finder asks a few questions about your project and emails you a free personalized report. Reports are prepared
          with the help of AI from the answers you give. They are general guidance, not a quote or a professional inspection.
        </p>
        <h2>How we make money</h2>
        <p>{DISCLOSURE}</p>
        <h2>Contact</h2>
        <p>Questions, corrections or privacy requests: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </div>
    </section>
  );
}
