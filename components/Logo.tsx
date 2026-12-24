import Link from 'next/link';

export default function Logo() {
  return (
    <Link href="/" className="logo" aria-label="TrueQuote Homes home">
      <span className="brandmark">
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 15 16 5l12 10M8 13v13h16V13M12 20l3 3 6-7" />
        </svg>
      </span>
      <span>TrueQuote<em>Homes</em></span>
    </Link>
  );
}
