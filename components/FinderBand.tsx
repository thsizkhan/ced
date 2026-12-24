import Link from 'next/link';
import { finderHref } from '@/lib/finder/link';
import type { FinderServiceSlug } from '@/lib/finder/services';

interface Props {
  title: string;
  service?: FinderServiceSlug;
  /** Slug of the page this sits on, recorded as the report's source. */
  from: string;
}

export default function FinderBand({ title, service, from }: Props) {
  return (
    <section className="finder-band">
      <div>
        <h2>{title}</h2>
        <p>Answer a few questions and get a free personalized report by email: what affects your cost, where you may be able to save, and what to ask before you pay.</p>
      </div>
      <Link href={finderHref(service, from, 'end')} className="btn">Get my free report</Link>
    </section>
  );
}
