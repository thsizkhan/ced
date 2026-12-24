'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SERVICE_LIST } from '@/lib/services';
import { CONTACT_EMAIL, DISCLOSURE, SITE_NAME } from '@/lib/site';

export default function Footer() {
  if (usePathname() === '/finder') {
    return (
      <footer className="finder-footer">
        <span>© {new Date().getFullYear()} {SITE_NAME}</span>
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Terms of Service</Link>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-cols">
          <div>
            <h2>{SITE_NAME}</h2>
            <p>Plan your home project, understand what drives the cost, and know what to ask before you pay.</p>
          </div>
          <div>
            <h2>Projects</h2>
            <Link href="/finder">Home Improvement Finder</Link>
            {SERVICE_LIST.map(s => <Link key={s.slug} href={`/${s.slug}`}>{s.name}</Link>)}
          </div>
          <div>
            <h2>Company</h2>
            <Link href="/about">About</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
        </div>
        <div className="footer-legal">
          {DISCLOSURE} Quote availability varies by location and service.
          <br />© {new Date().getFullYear()} {SITE_NAME}
        </div>
      </div>
    </footer>
  );
}
