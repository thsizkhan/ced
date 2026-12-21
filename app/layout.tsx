import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageViewTracker from '@/components/PageViewTracker';
import JsonLd from '@/components/JsonLd';
import { TRACKING_SCRIPT, META_PIXEL_ID } from '@/lib/tracking-script.mjs';
import { SITE_URL, SITE_NAME, CONTACT_EMAIL } from '@/lib/site';
import './globals.css';

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-sans', display: 'swap' });

const TITLE = 'TrueQuote Homes: Home Improvement Costs & Free Local Quotes';
const DESCRIPTION =
  'Free cost calculators and honest price guides for roofing, bathroom remodeling and window replacement. Compare free quotes from local pros before you sign.';

export const viewport: Viewport = { themeColor: '#2d5a3d' };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: '%s | TrueQuote Homes' },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: SITE_NAME, title: TITLE, description: DESCRIPTION, url: SITE_URL, locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <JsonLd
          data={[
            {
              '@context': 'https://schema.org',
              '@type': 'Organization',
              '@id': `${SITE_URL}/#organization`,
              name: SITE_NAME,
              url: SITE_URL,
              logo: `${SITE_URL}/icon.svg`,
              email: CONTACT_EMAIL,
              description: 'An independent home improvement cost guide and quote comparison service for US homeowners.',
            },
            {
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              '@id': `${SITE_URL}/#website`,
              name: SITE_NAME,
              url: SITE_URL,
              publisher: { '@id': `${SITE_URL}/#organization` },
            },
          ]}
        />
      </head>
      <body>
        {/* TikTok + Meta pixels and Beacon link wiring. Source: lib/tracking-script.mjs (guarded by test/tracking.test.mjs).
            Loaded after hydration because the pixel snippets insert <script> tags into the document. */}
        <Script id="tq-tracking" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: TRACKING_SCRIPT }} />
        {/* Raw HTML so React doesn't emit an image preload (which would fire the pixel for JS visitors too). */}
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1"/>`,
          }}
        />
        <PageViewTracker />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
