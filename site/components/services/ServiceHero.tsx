/**
 * components/services/ServiceHero.tsx
 * Fil d'Ariane, H1 ciblé, chapô, CTA et bandeau de chiffres.
 * Fond sombre : reprend le registre du hero de la homepage.
 */
import Link from "next/link";
import type { Service } from "@/lib/services";
import { EMAIL, PHONE_DISPLAY, PHONE_TEL } from "@/lib/site-content";
import HeroBackdrop from "@/components/HeroBackdrop";
import { HERO_IMAGES } from "@/lib/hero-images";

export default function ServiceHero({ service }: { service: Service }) {
  const subject = encodeURIComponent(`Demande de course - ${service.card.title}`);
  const photo = HERO_IMAGES[service.slug];

  return (
    <section className="relative overflow-hidden bg-ink text-white">
      {photo && <HeroBackdrop src={photo.src} position={photo.position} />}
      <div className="relative mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-12 pt-12">
        <nav
          aria-label="Fil d’Ariane"
          className="mb-9 font-mono text-[11px] tracking-[0.16em] text-white/40 uppercase"
        >
          <Link href="/" className="text-white/40 hover:text-white">
            Accueil
          </Link>
          <span className="px-2 text-white/25">›</span>
          <Link href="/services" className="text-white/40 hover:text-white">
            Prestations
          </Link>
          <span className="px-2 text-white/25">›</span>
          <span className="text-white/70">{service.card.title}</span>
        </nav>

        <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
          <span className="h-px w-6 bg-accent" />
          {service.card.tag}
        </div>

        <h1 className="mb-6 max-w-[22ch] text-balance text-[clamp(32px,4.4vw,58px)] font-bold leading-[1.05] tracking-[-0.035em]">
          {service.h1}
        </h1>

        <div className="flex flex-col">
        <p className="order-2 mb-10 max-w-[58ch] text-pretty text-[17px] leading-[1.6] text-white/75 md:order-1 md:mb-9">
          {service.intro}
        </p>

        <div className="order-1 mb-7 flex flex-wrap gap-3 md:order-2 md:mb-14">
          <a
            href="/#commander"
            className="rounded-[2px] bg-accent px-[26px] py-[15px] text-[15px] font-semibold text-white hover:bg-accent-dark"
          >
            Commander une course
          </a>
          <a
            href={`tel:${PHONE_TEL}`}
            className="rounded-[2px] border border-white/22 px-[26px] py-[15px] text-[15px] font-semibold text-white hover:border-white"
          >
            {PHONE_DISPLAY}
          </a>
        </div>
        </div>
      </div>

      {/* Bande de chiffres : même registre que celle de la homepage (fond clair
          pleine largeur, cases à filets), en variante : valeur alignée à gauche,
          barre orange en tête de case, libellé en mono.
          flex-col + order : <dt> doit précéder <dd> dans le DOM (règle des
          listes de définitions), la valeur s'affiche au-dessus du libellé. */}
      <dl
        className="relative grid border-t border-line bg-paper-card text-ink"
        style={{ gridTemplateColumns: `repeat(${service.stats.length}, minmax(0, 1fr))` }}
      >
        {service.stats.map((stat) => (
          <div
            key={stat.label}
            className="flex min-w-0 flex-col border-l border-t-2 border-line border-t-accent px-3 py-5 first:border-l-0 sm:px-[clamp(20px,4vw,28px)] md:py-8"
          >
            <dt className="order-2 mt-2 font-mono text-[9.5px] leading-[1.35] tracking-[0.08em] text-muted uppercase sm:text-[11px] sm:tracking-[0.14em]">
              {stat.label}
            </dt>
            <dd className="order-1 text-[clamp(20px,5.2vw,36px)] font-bold leading-none tracking-[-0.02em] tabular-nums">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
