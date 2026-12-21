'use client';

import { useEffect, useRef } from 'react';
import { staticBeaconHref } from '@/lib/tracking-script.mjs';

type TrackingWindow = Window & {
  tqBeaconUrl?: (service: string) => string;
  tqGo?: (event: unknown, link: HTMLAnchorElement, service: string) => boolean;
};

interface Props {
  /** Beacon sub2 value: roofing | bathroom | windows | other */
  service: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Outbound offer link to Beacon. Server HTML carries a safe static href
 * (sub1=organic, sub2=service); after hydration the inline tracking script
 * rewrites it with the visitor's sub/UTM/click IDs. Clicks always use native
 * anchor navigation; tqGo only refreshes the href and fires pixels.
 */
export default function BeaconLink({ service, className, children }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const w = window as TrackingWindow;
    try {
      if (ref.current && w.tqBeaconUrl) ref.current.href = w.tqBeaconUrl(service);
    } catch {
      /* keep static href */
    }
  }, [service]);

  return (
    <a
      ref={ref}
      href={staticBeaconHref(service)}
      data-service={service}
      className={className}
      rel="sponsored nofollow"
      onClick={event => {
        try {
          (window as TrackingWindow).tqGo?.(event, event.currentTarget, service);
        } catch {
          /* never block navigation */
        }
      }}
    >
      {children}
    </a>
  );
}
