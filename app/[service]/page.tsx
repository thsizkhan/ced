import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BeaconLink from '@/components/BeaconLink';
import Breadcrumbs from '@/components/Breadcrumbs';
import Faq from '@/components/Faq';
import FinderBand from '@/components/FinderBand';
import JsonLd from '@/components/JsonLd';
import { finderHref } from '@/lib/finder/link';
import { faqSchema, pageSchema } from '@/lib/schema';
import { SERVICE_LIST, getService } from '@/lib/services';
import { DISCLOSURE } from '@/lib/site';

type Props = { params: Promise<{ service: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return SERVICE_LIST.map(s => ({ service: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).service);
  if (!s) return {};
  return {
    title: s.metaTitle,
    description: s.metaDescription,
    alternates: { canonical: `/${s.slug}` },
    openGraph: { title: s.metaTitle, description: s.metaDescription, url: `/${s.slug}`, type: 'article' },
  };
}

export default async function ServicePage({ params }: Props) {
  const s = getService((await params).service);
  if (!s) notFound();

  return (
    <div className="site">
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs items={[{ name: s.name, path: `/${s.slug}` }]} />
          <h1>{s.h1}</h1>
          <p className="lead">{s.intro}</p>
          <div className="actions-row">
            <Link href={finderHref(s.finder, s.slug, 'top')} className="btn">Get my free project report</Link>
            <BeaconLink service={s.beacon} className="btn quiet">Compare free quotes →</BeaconLink>
          </div>
          <p className="disclosure">{DISCLOSURE}</p>
        </div>
      </section>

      <section className="block alt">
        <div className="wrap">
          <h2>What changes the cost</h2>
          <div className="grid grid-2">
            {s.costDrivers.map(d => <div className="card" key={d.title}><h3>{d.title}</h3><p>{d.body}</p></div>)}
          </div>
        </div>
      </section>

      <section className="block">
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

      <section className="block alt">
        <div className="narrow">
          <h2>Common questions</h2>
          <Faq items={s.faqs} />
        </div>
      </section>

      <div className="block">
        <div className="wrap">
          <FinderBand title={`Get a report for your ${s.noun} project`} service={s.finder} from={s.slug} />
        </div>
      </div>
      <JsonLd data={[faqSchema(s.faqs), pageSchema({ name: s.name, description: s.metaDescription, path: `/${s.slug}` })]} />
    </div>
  );
}
