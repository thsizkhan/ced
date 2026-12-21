import type { Metadata } from 'next';
import { CONTACT_EMAIL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  alternates: { canonical: '/privacy' },
  robots: { index: false, follow: true },
};

export default function Privacy() {
  return (
    <section className="page-hero">
      <div className="narrow legal">
        <h1>Privacy Policy</h1>
        <p className="muted">Last updated: December 2026</p>
        <p>This page explains what information TrueQuote Homes collects when you visit truequotehomes.com, and how it is used.</p>

        <h2>What we collect</h2>
        <p>When you visit this site, standard technical information may be collected automatically, such as your IP address, browser and device type, the pages you view and the links you click.</p>
        <p>If you use one of our cost calculators and ask for the detailed breakdown, we collect the email address and ZIP code you enter, the project details you selected, the page you were on and any campaign tags in the link you used (such as utm_source). We also record that you agreed to receive the estimate by email, with the time, IP address and browser.</p>

        <h2>Cookies and advertising pixels</h2>
        <p>We use cookies and advertising pixels (such as the Meta Pixel and TikTok Pixel) to measure how well our marketing works and to understand how visitors use the site. If you arrive from an ad, the link may include an advertising click ID that helps with that measurement. This data may be shared with the platform that showed you the ad, which handles it under its own privacy policy.</p>

        <h2>Third-party sites</h2>
        <p>When you choose to get quotes, you are taken to an independent quote marketplace that we do not operate. Anything you enter there, such as your name, address, email or phone, is collected by that site under its own privacy policy, which we encourage you to read before submitting. We are not responsible for other sites’ privacy practices.</p>

        <h2>How information is used</h2>
        <ul>
          <li>To show and email you the cost estimate you asked for.</li>
          <li>To send occasional home cost tips if you agreed. Every email has a way to unsubscribe.</li>
          <li>To run and improve the site and measure our marketing.</li>
        </ul>
        <p>We do not sell your email address or calculator answers, and we do not share them with contractors without your permission.</p>

        <h2>Service providers</h2>
        <p>We use service providers to host the site, store calculator requests and send email. They process data only on our behalf.</p>

        <h2>Your choices</h2>
        <ul>
          <li>You can block or delete cookies in your browser settings. The site works without them.</li>
          <li>You can opt out of interest-based ads at <a href="https://www.aboutads.info/choices" rel="nofollow">aboutads.info/choices</a>, or manage Facebook ad preferences at <a href="https://www.facebook.com/adpreferences" rel="nofollow">facebook.com/adpreferences</a>.</li>
          <li>You can email {CONTACT_EMAIL} with any privacy question or request, including requests to access, correct or delete your data, or to stop emails. California and other US state residents can use the same address to exercise their privacy rights.</li>
        </ul>

        <h2>Children</h2>
        <p>This site is for homeowners and intended for adults 18 and older. We do not knowingly collect information from children.</p>

        <h2>Changes</h2>
        <p>If this policy changes, the update will be posted on this page with a new date.</p>

        <h2>Contact</h2>
        <p>{CONTACT_EMAIL}</p>
      </div>
    </section>
  );
}
