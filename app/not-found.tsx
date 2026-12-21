import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="hero">
      <div className="narrow">
        <h1>Page not found</h1>
        <p className="lead">That page doesn’t exist. Try one of our cost calculators instead.</p>
        <Link href="/cost-calculators" className="btn btn-amber">See cost calculators</Link>
      </div>
    </section>
  );
}
