import type { Metadata } from 'next';
import Finder from '@/components/finder/Finder';
import HeroArt from '@/components/finder/HeroArt';
import { SERVICE_SLUGS } from '@/lib/finder/services';
import './finder.css';

const title = 'Home Improvement Finder: Free Personalized Project Report';
const description =
  'Tell us what you want to improve and get a free personalized report by email: what drives your cost, where you may be able to save, and what to ask before you pay.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/finder' },
  openGraph: { title, description, url: '/finder', type: 'website' },
};

const BENEFITS = ['Discover what could save you money', 'Know what to ask before paying a contractor', 'Free personalized report, straight to your inbox'];

type Query = Record<string, string | string[] | undefined>;

export default async function FinderPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === 'string' ? q[k] : '');
  // Links from articles: /finder?service=windows&from=standard-window-sizes&cta=mid
  const services = [...new Set(one('service').split(','))].filter(s => SERVICE_SLUGS.includes(s));

  return (
    <div className="finder">
      <div className="layout">
        <aside className="intro">
          <div className="eyebrow">The home improvement finder</div>
          <h1>Plan smarter.<br />Improve your home.<br /><em>Spend wisely.</em></h1>
          <p>Tell us what you need. We’ll help you explore your options, understand what drives costs and find practical ways to avoid unnecessary expenses.</p>
          <HeroArt />
          <div className="benefits">
            {BENEFITS.map(b => (
              <div key={b}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" />
                </svg>
                {b}
              </div>
            ))}
          </div>
        </aside>
        <section className="phone" aria-label="Home Improvement Finder">
          <Finder services={services} from={one('from')} cta={one('cta')} />
        </section>
      </div>
    </div>
  );
}
