'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { rememberLanding } from './finder/api';

type PixelWindow = Window & {
  fbq?: (...args: unknown[]) => void;
  ttq?: { page?: () => void };
};

/** Fires Meta and TikTok PageView on client-side navigations (the first view is sent by the inline script). */
export default function PageViewTracker() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      rememberLanding();
      return;
    }
    const w = window as PixelWindow;
    try { w.fbq?.('track', 'PageView'); } catch { /* ignore */ }
    try { w.ttq?.page?.(); } catch { /* ignore */ }
  }, [pathname]);

  return null;
}
