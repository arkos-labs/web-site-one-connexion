/**
 * components/FaqAccordion.tsx
 * FAQ en <details>/<summary> natifs : pas de JavaScript, réponses présentes
 * dans le HTML servi. Même présentation sur toutes les pages publiques.
 */
export default function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="mx-auto grid max-w-[860px] gap-px border border-line bg-line text-left">
      {items.map(({ q, a }) => (
        <details key={q} className="group bg-paper-card">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-[26px] py-[20px] text-[16.5px] font-semibold tracking-[-0.01em] text-ink hover:text-accent-dark">
            {q}
            <span aria-hidden="true" className="shrink-0 font-mono text-[18px] leading-none text-accent-dark group-open:hidden">+</span>
            <span aria-hidden="true" className="hidden shrink-0 font-mono text-[18px] leading-none text-accent-dark group-open:block">−</span>
          </summary>
          <p className="px-[26px] pb-[22px] text-[15.5px] leading-[1.7] text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}
