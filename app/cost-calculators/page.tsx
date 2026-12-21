import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import { SERVICE_LIST } from '@/lib/services';
import { formatUsd } from '@/lib/estimate';

export const metadata: Metadata = {
  title: 'Free Home Improvement Cost Calculators (2026)',
  description: 'Free calculators for roof replacement, bathroom remodel and window replacement costs. Get an instant price range and a detailed breakdown.',
  alternates: { canonical: '/cost-calculators' },
};

export default function CalculatorsIndex() {
  return (
    <section className="page-hero">
      <div className="wrap">
        <Breadcrumbs items={[{ name: 'Cost calculators', path: '/cost-calculators' }]} />
        <h1>Free Home Improvement Cost Calculators</h1>
        <p className="lead">See what your project should cost before you talk to a contractor. Each calculator gives you an instant range, adjusted for your area.</p>
        <div className="grid grid-3">
          {SERVICE_LIST.map(s => (
            <Link key={s.slug} href={`/${s.slug}/cost-calculator`} className="card">
              <h2 style={{ fontSize: '1.15rem' }}>{s.calculatorTitle}</h2>
              <div className="price">{formatUsd(s.nationalLow)} – {formatUsd(s.nationalHigh)}</div>
              <p>{s.calculatorDescription}</p>
              <span className="more">Open calculator →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
