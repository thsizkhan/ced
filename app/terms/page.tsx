import type { Metadata } from 'next';
import { CONTACT_EMAIL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms of Service',
  alternates: { canonical: '/terms' },
  robots: { index: false, follow: true },
};

export default function Terms() {
  return (
    <section className="page-hero">
      <div className="narrow legal">
        <h1>Terms of Service</h1>
        <p className="muted">Last updated: December 2026</p>
        <p>By using truequotehomes.com, you agree to these terms.</p>

        <h2>What this site is</h2>
        <p>TrueQuote Homes is an independent comparison service. We publish home improvement cost information and help homeowners request quotes from third-party home service marketplaces and providers. We are not a contractor and do not perform, supervise or guarantee any home services.</p>

        <h2>Cost estimates</h2>
        <p>Calculator results and cost ranges are general estimates for planning only. They are not quotes, bids or offers, and actual prices depend on your home, materials, local conditions and the contractor you choose.</p>

        <h2>Compensation disclosure</h2>
        <p>We may receive compensation from partners when you click links on this site or request quotes through them. This site is a marketing platform, not an endorsement of any specific provider.</p>

        <h2>Third-party sites</h2>
        <p>When you choose to get quotes, you’ll be taken to sites we don’t own or control. Anything you submit there, and any quotes or services you receive, are between you and those parties under their own terms. Always verify a contractor’s licensing, insurance and references before hiring.</p>

        <h2>No guarantees</h2>
        <p>We don’t guarantee that quotes will be available in your area, how many you’ll receive, or that any particular price or saving will be achieved. Mentions of price differences reflect general market variability, not promised results.</p>

        <h2>Fair use</h2>
        <p>Use the site for normal personal purposes only. No bots, scraping or attempts to interfere with how it works.</p>

        <h2>Liability</h2>
        <p>The site is provided as-is. To the fullest extent permitted by law, we are not liable for damages arising from your use of this site or of any third-party service you reach through it.</p>

        <h2>Changes</h2>
        <p>We may update the site or these terms at any time; continued use means you accept the current version.</p>

        <h2>Contact</h2>
        <p>{CONTACT_EMAIL}</p>
      </div>
    </section>
  );
}
