import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/Calculator';
import JsonLd from '@/components/JsonLd';
import Faq from '@/components/Faq';
import { SERVICE_LIST, getService } from '@/lib/services';
import { AREA_OPTIONS } from '@/lib/areas';
import { calculatorSchema, faqSchema } from '@/lib/schema';

type Params = { params: { service: string } };

export const dynamicParams = false;
export function generateStaticParams() {
  return SERVICE_LIST.map(s => ({ service: s.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const s = getService(params.service);
  if (!s) return {};
  const title = `${s.calculatorTitle} (2026): Free Instant Estimate`;
  return {
    title: { absolute: title },
    description: s.calculatorDescription,
    alternates: { canonical: `/${s.slug}/cost-calculator` },
    openGraph: { title, description: s.calculatorDescription, url: `/${s.slug}/cost-calculator` },
  };
}

export default function CalculatorPage({ params }: Params) {
  const s = getService(params.service);
  if (!s) notFound();
  const path = `/${s.slug}/cost-calculator`;

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs items={[{ name: s.name, path: `/${s.slug}` }, { name: 'Cost calculator', path }]} />
          <h1>{s.calculatorTitle}</h1>
          <p className="lead">{s.calculatorDescription}</p>
          <Calculator service={s.slug} beacon={s.beacon} title="Your project" areas={AREA_OPTIONS} />
        </div>
      </section>

      <section className="block alt">
        <div className="narrow prose">
          <h2>How this calculator works</h2>
          <p>
            We start from 2026 national installed-cost ranges for each material and option, then adjust for your area’s
            labor and material costs. The result is the range most homeowners in that situation pay, not a bid. A
            contractor will confirm the price after seeing your home.
          </p>
          <p>
            Want the background? Read our <Link href={`/${s.slug}`}>{s.name.toLowerCase()} cost guide</Link>, or check
            local prices in your city.
          </p>
          <h2>Common questions</h2>
          <Faq items={s.faqs.slice(0, 3)} />
        </div>
      </section>

      <JsonLd data={[calculatorSchema(s.calculatorTitle, s.calculatorDescription, path), faqSchema(s.faqs.slice(0, 3))]} />
    </>
  );
}
