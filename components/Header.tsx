'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SERVICE_LIST } from '@/lib/services';
import Logo from './Logo';

export default function Header() {
  // The Finder keeps the visitor on one task, so its header has no menu.
  if (usePathname() === '/finder') {
    return (
      <header className="site-header">
        <Logo />
        <div className="header-note">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2" />
          </svg>
          Free project report
        </div>
      </header>
    );
  }

  const links = SERVICE_LIST.map(s => <Link key={s.slug} href={`/${s.slug}`}>{s.shortName}</Link>);
  return (
    <header className="site-header">
      <Logo />
      <nav className="nav-links" aria-label="Main">
        {links}
        <Link href="/finder" className="nav-cta">Get my free report</Link>
      </nav>
      <details className="menu">
        <summary>Menu</summary>
        <nav className="menu-panel" aria-label="Main menu">
          <Link href="/finder">Get my free report</Link>
          {links}
          <Link href="/about">About</Link>
        </nav>
      </details>
    </header>
  );
}
