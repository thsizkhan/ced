import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="site hero">
      <div className="narrow">
        <h1>Page not found</h1>
        <p className="lead">That page doesn’t exist. You can still get a free report for your home project.</p>
        <Link href="/finder" className="btn">Open the Finder</Link>
      </div>
    </section>
  );
}
