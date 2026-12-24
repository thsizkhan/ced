import type { Metadata } from 'next';
import UnsubscribeForm from './UnsubscribeForm';

export const metadata: Metadata = { title: 'Unsubscribe', robots: { index: false, follow: false } };

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  const { t } = await searchParams;
  return (
    <section className="site hero">
      <div className="narrow">
        <h1>Unsubscribe</h1>
        <UnsubscribeForm token={typeof t === 'string' ? t : ''} />
      </div>
    </section>
  );
}
