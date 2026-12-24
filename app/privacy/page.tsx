import type { Metadata } from 'next';
import { CONTACT_EMAIL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  alternates: { canonical: '/privacy' },
  robots: { index: false, follow: true },
};

export default function Privacy() {
  return (
    <section className="site page-hero">
      <div className="narrow legal">
        <h1>Privacy Policy</h1>
        <p className="muted">Last updated: December 2026</p>
        <p>This page explains what information TrueQuote Homes collects when you visit truequotehomes.com, and how it is used.</p>

        <h2>What we collect</h2>
        <p>When you visit this site, standard technical information may be collected automatically, such as your IP address, browser and device type, the pages you view and the links you click.</p>
        <p>If you use the Home Improvement Finder, we collect the projects and answers you choose, anything you type about your project, your timeline, your email address and your ZIP code. We save your answers as you go, starting with your first choice, and we keep them even if you do not finish. We also record the page that brought you to the Finder and any campaign tags or advertising click IDs in the link you used.</p>
        <p>When you ask for a report or agree to marketing emails, we record what you agreed to, with the time, IP address and browser.</p>

        <h2>Cookies and advertising pixels</h2>
        <p>We use cookies and advertising pixels (such as the Meta Pixel and TikTok Pixel) to measure how well our marketing works and to understand how visitors use the site. If you arrive from an ad, the link may include an advertising click ID that helps with that measurement. This data may be shared with the platform that showed you the ad, which handles it under its own privacy policy.</p>

        <h2>Third-party sites</h2>
        <p>When you choose to get quotes, you are taken to an independent quote marketplace that we do not operate. Anything you enter there, such as your name, address, email or phone, is collected by that site under its own privacy policy, which we encourage you to read before submitting. We are not responsible for other sites’ privacy practices.</p>

        <h2>How information is used</h2>
        <ul>
          <li>To prepare your personalized project report and email it to you.</li>
          <li>To send home improvement tips and offers, only if you ticked the box for them. Every marketing email has a way to unsubscribe.</li>
          <li>To run, protect and improve the site, and to measure which pages and campaigns are useful.</li>
        </ul>

        <h2>How AI is used</h2>
        <p>We use OpenAI to help write your report. We send it your project answers, your timeline, your state and what you typed about your project. We do not send your email address or ZIP code, and we remove email addresses and phone numbers we detect in your text. Please leave out names, phone numbers and street addresses.</p>

        <h2>Service providers</h2>
        <p>We use service providers to host the site, store Finder answers, prepare reports and send email. The Finder does not send your email address or answers to contractors or to the advertising pixels.</p>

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
