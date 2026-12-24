import type { FinderServiceSlug } from './services';

export type CtaPosition = 'top' | 'mid' | 'end';

/**
 * Link that opens the Finder with services preselected and its source recorded.
 * `from` is the slug of the page that holds the link, e.g. "standard-window-sizes".
 */
export function finderHref(services?: FinderServiceSlug | FinderServiceSlug[], from?: string, cta?: CtaPosition): string {
  const q: string[] = [];
  const list = services ? [services].flat() : [];
  if (list.length) q.push(`service=${list.join(',')}`);
  if (from) q.push(`from=${encodeURIComponent(from)}`);
  if (cta) q.push(`cta=${cta}`);
  return q.length ? `/finder?${q.join('&')}` : '/finder';
}
