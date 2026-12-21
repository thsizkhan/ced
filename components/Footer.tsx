import Link from 'next/link';
import { SERVICE_LIST } from '@/lib/services';
import { CITIES } from '@/lib/cities';
import { CONTACT_EMAIL, DISCLOSURE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-cols">
          <div>
            <h4>TrueQuote Homes</h4>
            <p>Honest cost estimates and free, no-obligation quotes from local home improvement pros. Always compare before you sign.</p>
          </div>
          <div>
            <h4>Services</h4>
            {SERVICE_LIST.map(s => (
              <Link key={s.slug} href={`/${s.slug}`}>{s.name}</Link>
            ))}
          </div>
          <div>
            <h4>Calculators</h4>
            {SERVICE_LIST.map(s => (
              <Link key={s.slug} href={`/${s.slug}/cost-calculator`}>{s.shortName} cost</Link>
            ))}
          </div>
          <div>
            <h4>Company</h4>
            <Link href="/about">About</Link>
            <Link href="/locations">Locations ({CITIES.length} metros)</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
        </div>
        <div className="footer-legal">
          {DISCLOSURE} Quote availability varies by location and service. Cost estimates are typical ranges for planning only, not offers or bids.
          <br />© {new Date().getFullYear()} TrueQuote Homes
        </div>
      </div>
    </footer>
  );
}
