import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { SERVICE_LIST } from '@/lib/services';
import { CITIES } from '@/lib/cities';

// Bump when page content changes meaningfully.
const CONTENT_UPDATED = new Date('2026-12-21');

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (p: string) => `${SITE_URL}${p}`;
  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: CONTENT_UPDATED, changeFrequency: 'weekly', priority: 1 },
    { url: url('/cost-calculators'), lastModified: CONTENT_UPDATED, changeFrequency: 'monthly', priority: 0.8 },
    { url: url('/locations'), lastModified: CONTENT_UPDATED, changeFrequency: 'monthly', priority: 0.6 },
    { url: url('/about'), lastModified: CONTENT_UPDATED, changeFrequency: 'yearly', priority: 0.3 },
  ];
  for (const s of SERVICE_LIST) {
    entries.push({ url: url(`/${s.slug}`), lastModified: CONTENT_UPDATED, changeFrequency: 'monthly', priority: 0.9 });
    entries.push({ url: url(`/${s.slug}/cost-calculator`), lastModified: CONTENT_UPDATED, changeFrequency: 'monthly', priority: 0.8 });
    for (const c of CITIES) {
      entries.push({ url: url(`/${s.slug}/${c.slug}`), lastModified: CONTENT_UPDATED, changeFrequency: 'monthly', priority: 0.7 });
    }
  }
  return entries;
}
