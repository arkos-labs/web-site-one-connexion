/**
 * components/FaqAccordion.tsx
 * FAQ en <details>/<summary> natifs : pas de JavaScript, réponses présentes
 * dans le HTML servi. Même présentation sur toutes les pages publiques.
 */
import { ChevronDown } from "lucide-react";
import InlineLinks from "@/components/InlineLinks";

export default function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="mx-auto grid w-full max-w-[760px] gap-3 text-left">
      {items.map(({ q, a }) => (
        <details key={q} className="group rounded-2xl border border-line bg-paper-card shadow-sm transition-colors open:border-accent hover:border-accent">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-semibold text-ink sm:px-6 [&::-webkit-details-marker]:hidden">
            {q.replace(/ \?/g, "\u00a0?")}
            <ChevronDown aria-hidden="true" size={20} className="shrink-0 text-accent transition-transform group-open:rotate-180" />
          </summary>
          <p className="px-5 pb-5 text-[15px] leading-[1.65] text-muted sm:px-6"><InlineLinks text={a} /></p>
        </details>
      ))}
    </div>
  );
}
