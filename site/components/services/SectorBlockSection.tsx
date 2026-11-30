/**
 * components/services/SectorBlockSection.tsx
 * Bloc « métier » d'une page service : un H2, un titre, un constat, trois précautions,
 * une comparaison chiffrée, une question fréquente et un appel à l'action.
 */
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/site-content";
import { SECTOR_BLOCKS } from "@/lib/services/sector-blocks";

const H2_CLASS = "text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]";

export default function SectorBlockSection({ slug }: { slug: string }) {
  const b = SECTOR_BLOCKS[slug];
  if (!b) return null;
  return (
    <section className="border-b border-line py-[56px] md:py-[72px]">
      <h2 className={`mb-7 max-w-[26ch] ${H2_CLASS}`}>{b.h2}</h2>
      <div className="grid max-w-[68ch] gap-5">
        <p className="text-[17px] font-bold tracking-[-0.01em]">{b.title}</p>
        <p className="text-[16.5px] leading-[1.65] text-muted">{b.lead}</p>
        <ul className="grid gap-2 text-[16px] text-muted">
          {b.bullets.map((item) => (
            <li key={item} className="border-l-2 border-accent pl-4">{item}</li>
          ))}
        </ul>
        <p className="text-[16.5px] leading-[1.65] text-muted">{b.comparison}</p>
        <div>
          <p className="mb-2 font-bold tracking-[-0.01em]">{b.question}</p>
          <p className="text-[16px] leading-[1.65] text-muted">{b.answer}</p>
        </div>
        <p className="text-[16.5px] font-semibold">
          {b.cta}{" "}
          <a href={`tel:${PHONE_TEL}`} className="text-accent-dark hover:underline">{PHONE_DISPLAY}</a>
        </p>
      </div>
    </section>
  );
}
