import { CITIES } from './cities';
import type { AreaOption } from '@/components/Calculator';

export const AREA_OPTIONS: AreaOption[] = CITIES.map(c => ({
  slug: c.slug,
  label: `${c.name}, ${c.stateCode}`,
  costFactor: c.costFactor,
}));

export function areaFactor(slug: unknown): number {
  if (typeof slug !== 'string') return 1;
  return CITIES.find(c => c.slug === slug)?.costFactor ?? 1;
}
