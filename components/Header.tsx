import Link from 'next/link';
import Logo from './Logo';
import { SERVICE_LIST } from '@/lib/services';

export default function Header() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="brand" aria-label="TrueQuote Homes home">
          <Logo />
          <span>TrueQuote <em>Homes</em></span>
        </Link>
        <nav className="nav-links" aria-label="Main">
          {SERVICE_LIST.map(s => (
            <Link key={s.slug} href={`/${s.slug}`}>{s.shortName}</Link>
          ))}
          <Link href="/cost-calculators">Cost calculators</Link>
          <Link href="/locations">Locations</Link>
          <Link href="/cost-calculators" className="nav-cta">Get my estimate</Link>
        </nav>
        <details className="menu">
          <summary>Menu</summary>
          <div className="menu-panel">
            {SERVICE_LIST.map(s => (
              <Link key={s.slug} href={`/${s.slug}`}>{s.name}</Link>
            ))}
            <Link href="/cost-calculators">Cost calculators</Link>
            <Link href="/locations">Locations</Link>
            <Link href="/about">About</Link>
          </div>
        </details>
      </div>
    </header>
  );
}
