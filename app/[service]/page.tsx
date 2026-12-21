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
import { CITIES } from '@/lib/cities';
import { AREA_OPTIONS } from '@/lib/areas';
import { formatUsd } from '@/lib/estimate';
import { faqSchema, serviceSchema } from '@/lib/schema';
import { DISCLOSURE, PRICES_UPDATED } from '@/lib/site';

type Params = { params: { service: string } };

export const dynamicParams = false;
export function generateStaticParams() {
  return SERVICE_LIST.map(s => ({ service: s.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const s = getService(params.service);
  if (!s) return {};
  return {
    title: { absolute: s.metaTitle },
    description: s.metaDescription,
    alternates: { canonical: `/${s.slug}` },
    openGraph: { title: s.metaTitle, description: s.metaDescription, url: `/${s.slug}`, type: 'article' },
  };
}

export default function ServiceHub({ params }: Params) {
  const s = getService(params.service);
  if (!s) notFound();

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs items={[{ name: s.name, path: `/${s.slug}` }]} />
          <h1>{s.h1}</h1>
          <p className="lead">{s.intro}</p>
          <div className="stat-row">
            <div className="stat"><b>{formatUsd(s.nationalLow)} – {formatUsd(s.nationalHigh)}</b><span>{s.nationalNote}</span></div>
            <div className="stat"><b>{CITIES.length} metros</b><span>with local price ranges</span></div>
            <div className="stat"><b>{PRICES_UPDATED}</b><span>prices last reviewed</span></div>
          </div>
          <div className="hero-actions" style={{ justifyContent: 'flex-start' }}>
            <a href="#calculator" className="btn btn-green">Estimate my cost</a>
            <BeaconLink service={s.beacon} className="btn btn-amber">Compare free quotes →</BeaconLink>
          </div>
          <p className="disclosure">{DISCLOSURE}</p>
        </div>
      </section>

      <section className="block alt">
        <div className="wrap">
          <Calculator service={s.slug} beacon={s.beacon} title={s.calculatorTitle} areas={AREA_OPTIONS} />
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <h2>What affects {s.noun} cost</h2>
          <div className="grid grid-2" style={{ marginTop: 16 }}>
            {s.costDrivers.map(d => (
              <div className="card" key={d.title}>
                <h3>{d.title}</h3>
                <p>{d.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="wrap grid grid-2">
          <div>
            <h2>Signs it’s time</h2>
            <ul className="check-list">{s.signs.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h2>Before you hire</h2>
            <ul className="check-list">{s.checklist.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <h2>{s.name} cost by city</h2>
          <p className="section-sub">Local labor rates, permits and weather change the price. Choose your metro for local ranges and advice.</p>
          <div className="city-links">
            {CITIES.map(c => (
              <Link key={c.slug} href={`/${s.slug}/${c.slug}`}>{c.name}, {c.stateCode}</Link>
            ))}
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="narrow">
          <h2>{s.name} FAQ</h2>
          <Faq items={s.faqs} />
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <QuoteBand
            service={s.beacon}
            title={`Compare ${s.noun} quotes from local pros`}
            body="Answer a few quick questions and get up to 3 competing quotes. Free, and no obligation to hire."
          />
        </div>
      </section>

      <StickyCta service={s.beacon} label={`Get free ${s.shortName.toLowerCase()} quotes`} />
      <JsonLd data={[faqSchema(s.faqs), serviceSchema({ name: s.name, description: s.metaDescription, path: `/${s.slug}`, low: s.nationalLow, high: s.nationalHigh })]} />
    </>
  );
}
