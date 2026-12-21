import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import BeaconLink from '@/components/BeaconLink';
import Calculator from '@/components/Calculator';
import Faq from '@/components/Faq';
import JsonLd from '@/components/JsonLd';
import QuoteBand from '@/components/QuoteBand';
import StickyCta from '@/components/StickyCta';
import { SERVICE_LIST, getService } from '@/lib/services';
import { CITIES, CLIMATE_LABEL, getCity } from '@/lib/cities';
import { formatUsd } from '@/lib/estimate';
import { cityFaqs, cityRange, cityServiceNote, vsNational } from '@/lib/cityContent';
import { faqSchema, serviceSchema } from '@/lib/schema';
import { DISCLOSURE, PRICES_UPDATED } from '@/lib/site';

type Params = { params: { service: string; city: string } };

export const dynamicParams = false;
export function generateStaticParams() {
  return SERVICE_LIST.flatMap(s => CITIES.map(c => ({ service: s.slug, city: c.slug })));
}

export function generateMetadata({ params }: Params): Metadata {
  const s = getService(params.service);
  const c = getCity(params.city);
  if (!s || !c) return {};
  const r = cityRange(c, s);
  const title = `${s.name} Cost in ${c.name}, ${c.stateCode} (2026) | Free Quotes`;
  const description = `${s.name} in ${c.name} typically costs ${formatUsd(r.low)}–${formatUsd(r.high)}. See local prices, permit and climate tips, and compare free quotes from ${c.name} pros.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/${s.slug}/${c.slug}` },
    openGraph: { title, description, url: `/${s.slug}/${c.slug}`, type: 'article' },
  };
}

export default function CityServicePage({ params }: Params) {
  const s = getService(params.service);
  const c = getCity(params.city);
  if (!s || !c) notFound();

  const path = `/${s.slug}/${c.slug}`;
  const r = cityRange(c, s);
  const faqs = cityFaqs(c, s);
  const sameState = CITIES.filter(x => x.slug !== c.slug && x.stateCode === c.stateCode);
  const others = CITIES.filter(x => x.slug !== c.slug && x.stateCode !== c.stateCode);
  const nearbyCities = [...sameState, ...others].slice(0, 8);

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs items={[{ name: s.name, path: `/${s.slug}` }, { name: `${c.name}, ${c.stateCode}`, path }]} />
          <h1>{s.name} Cost in {c.name}, {c.stateCode}</h1>
          <p className="lead">
            Most {c.name} homeowners pay about {formatUsd(r.low)} to {formatUsd(r.high)} for a typical {s.noun}.
            Prices here run {vsNational(c)}. Check your own estimate below, then compare quotes from local pros.
          </p>
          <div className="chips">
            {c.climate.map(k => <span key={k} className="chip warn">{CLIMATE_LABEL[k]}</span>)}
            <span className="chip">Most homes built {c.homeEra}</span>
          </div>
          <div className="hero-actions" style={{ justifyContent: 'flex-start' }}>
            <BeaconLink service={s.beacon} className="btn btn-amber">Get free {c.name} quotes →</BeaconLink>
            <a href="#calculator" className="btn btn-ghost">Estimate my cost</a>
          </div>
          <p className="disclosure">{DISCLOSURE}</p>
        </div>
      </section>

      <section className="block alt">
        <div className="wrap">
          <Calculator
            service={s.slug}
            beacon={s.beacon}
            title={`${s.shortName} cost calculator for ${c.name}`}
            area={{ slug: c.slug, label: `${c.name}, ${c.stateCode}`, costFactor: c.costFactor }}
          />
        </div>
      </section>

      <section className="block">
        <div className="narrow prose">
          <h2>What to know about {s.noun} in {c.name}</h2>
          <p>{c.local}</p>
          <p>{cityServiceNote(c, s)}</p>
          <h3>What drives the price in {c.name}</h3>
          <ul>
            {s.costDrivers.slice(0, 4).map(d => <li key={d.title}><strong>{d.title}.</strong> {d.body}</li>)}
          </ul>
          <p className="muted" style={{ fontSize: '.88rem' }}>
            Local ranges use national installed costs adjusted to {c.name}-area construction costs. Prices last reviewed {PRICES_UPDATED}.
          </p>
        </div>
      </section>

      <section className="block alt">
        <div className="narrow">
          <h2>Before you hire in {c.name}</h2>
          <ul className="check-list">{s.checklist.map(x => <li key={x}>{x}</li>)}</ul>
          <p style={{ marginTop: 10, color: 'var(--mut)', fontSize: '.92rem' }}>
            Serving homeowners across the {c.name} area, including {c.nearby.join(', ')}.
          </p>
        </div>
      </section>

      <section className="block">
        <div className="narrow">
          <h2>{s.name} in {c.name}: FAQ</h2>
          <Faq items={faqs} />
        </div>
      </section>

      <section className="block alt">
        <div className="wrap grid grid-2">
          <div>
            <h3>Other projects in {c.name}</h3>
            <ul className="check-list" style={{ marginTop: 10 }}>
              {SERVICE_LIST.filter(x => x.slug !== s.slug).map(x => (
                <li key={x.slug}><Link href={`/${x.slug}/${c.slug}`}>{x.name} cost in {c.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{s.name} cost in other cities</h3>
            <div className="city-links" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginTop: 10 }}>
              {nearbyCities.map(x => <Link key={x.slug} href={`/${s.slug}/${x.slug}`}>{x.name}, {x.stateCode}</Link>)}
            </div>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <QuoteBand
            service={s.beacon}
            title={`Compare ${c.name} ${s.noun} quotes`}
            body={`Answer a few quick questions and get up to 3 competing quotes from ${c.name}-area pros. Free, with no obligation to hire.`}
          />
        </div>
      </section>

      <StickyCta service={s.beacon} label={`Get free ${c.name} quotes`} />
      <JsonLd
        data={[
          faqSchema(faqs),
          serviceSchema({
            name: `${s.name} in ${c.name}, ${c.stateCode}`,
            description: `Typical ${s.noun} costs and free quote comparison for ${c.name}, ${c.state}.`,
            path,
            low: r.low,
            high: r.high,
            areaServed: { '@type': 'City', name: c.name, containedInPlace: { '@type': 'State', name: c.state } },
          }),
        ]}
      />
    </>
  );
}
