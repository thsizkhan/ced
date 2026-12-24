import type { MetadataRoute } from 'next';
import { SERVICE_LIST } from '@/lib/services';
import { SITE_URL } from '@/lib/site';

// Bump when page content changes meaningfully.
const CONTENT_UPDATED = new Date('2026-12-24');

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/finder', ...SERVICE_LIST.map(s => `/${s.slug}`), '/about'];
  return paths.map(p => ({ url: `${SITE_URL}${p}`, lastModified: CONTENT_UPDATED }));
}
