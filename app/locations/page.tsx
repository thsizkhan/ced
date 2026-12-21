import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import { SERVICE_LIST } from '@/lib/services';
import { CITIES } from '@/lib/cities';

export const metadata: Metadata = {
  title: 'Home Improvement Costs by City',
  description: `Local roofing, bathroom remodeling and window replacement costs in ${CITIES.length} US metro areas, with free quotes from local pros.`,
  alternates: { canonical: '/locations' },
};

export default function Locations() {
  const byState = CITIES.reduce<Record<string, typeof CITIES>>((acc, c) => {
    (acc[c.state] ??= []).push(c);
    return acc;
  }, {});
  return (
    <section className="page-hero">
      <div className="wrap">
        <Breadcrumbs items={[{ name: 'Locations', path: '/locations' }]} />
        <h1>Home Improvement Costs by City</h1>
        <p className="lead">Local labor rates, permits and weather all change what a project costs. Pick your city and service for local prices.</p>
        <div className="grid grid-2">
          {Object.keys(byState).sort().map(state => (
            <div className="card" key={state}>
              <h2 style={{ fontSize: '1.15rem' }}>{state}</h2>
              {byState[state].map(c => (
                <div key={c.slug} style={{ marginTop: 10 }}>
                  <strong>{c.name}</strong>
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '.93rem' }}>
                    {SERVICE_LIST.map(s => <Link key={s.slug} href={`/${s.slug}/${c.slug}`}>{s.shortName}</Link>)}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
