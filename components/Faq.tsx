import type { Faq as FaqItem } from '@/lib/services';

export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq">
      {items.map(f => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
