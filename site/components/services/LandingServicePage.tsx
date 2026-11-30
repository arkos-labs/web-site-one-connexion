/**
 * components/services/LandingServicePage.tsx
 * Gabarit des pages de lib/services/landing.ts : un H1, quatre H2 du plan (cinq avec une FAQ),
 * aucun lien interne dans le corps sauf [ancre](/chemin) dans une page au plan étendu.
 */
import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import InlineLinks, { stripLinks } from "@/components/InlineLinks";
import SectorBlockSection from "@/components/services/SectorBlockSection";
import type { LandingService } from "@/lib/services/landing";
import { PHONE_DISPLAY, PHONE_TEL, SITE_URL } from "@/lib/site-content";

const H2_CLASS = "text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]";

export function landingMetadata(page: LandingService): Metadata {
  const url = `/services/${page.slug}`;
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "ONE CONNEXION - Coursier B2B Paris & Île-de-France" }],
      title: page.title,
      description: page.description,
      url,
      type: "website",
      locale: "fr_FR",
    },
  };
}

export default function LandingServicePage({ page }: { page: LandingService }) {
  const pageUrl = `${SITE_URL}/services/${page.slug}`;

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: page.name,
    description: page.description,
    areaServed: { "@type": "AdministrativeArea", name: "Île-de-France" },
    provider: { "@id": `${SITE_URL}/#organization` },
    url: pageUrl,
    ...(page.offers && {
      offers: page.offers.map((o) => ({
        "@type": "Offer",
        name: o.name,
        price: String(o.price),
        priceCurrency: "EUR",
        url: pageUrl,
        priceSpecification: {
          "@type": "PriceSpecification",
          price: String(o.price),
          priceCurrency: "EUR",
          valueAddedTaxIncluded: true,
        },
      })),
    }),
  };

  const faqSchema = page.faq && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: stripLinks(item.answer) },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Prestations", item: `${SITE_URL}/services` },
      { "@type": "ListItem", position: 3, name: page.name, item: pageUrl },
    ],
  };

  return (
    <>
      <JsonLd data={serviceSchema} />
      <JsonLd data={breadcrumbSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-16 pt-12">
          <nav aria-label="Fil d’Ariane" className="mb-9 font-mono text-[11px] tracking-[0.16em] text-white/40 uppercase">
            <Link href="/" className="text-white/40 hover:text-white">Accueil</Link>
            <span className="px-2 text-white/25">›</span>
            <Link href="/services" className="text-white/40 hover:text-white">Prestations</Link>
            <span className="px-2 text-white/25">›</span>
            <span className="text-white/70">{page.name}</span>
          </nav>

          <h1 className="mb-6 max-w-[22ch] text-balance text-[clamp(32px,4.4vw,58px)] font-bold leading-[1.05] tracking-[-0.035em]">
            {page.h1}
          </h1>

          <div className="flex flex-col">
          <p className="order-2 max-w-[58ch] text-pretty text-[17px] leading-[1.6] text-white/75 md:order-1 md:mb-9">{page.intro}</p>

          <div className="order-1 mb-7 flex flex-wrap gap-3 md:order-2 md:mb-0">
            <a href="/#commander" className="rounded-[2px] bg-accent px-[26px] py-[15px] text-[15px] font-semibold text-white hover:bg-accent-dark">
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
      </section>

      <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)]">
        {page.sections.map((s) => (
          <section key={s.title} className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 border-b border-line py-[56px] last:border-b-0 md:py-[72px]">
            <h2 className={`max-w-[22ch] ${H2_CLASS}`}>{s.title}</h2>
            <div className="grid max-w-[68ch] content-start gap-5">
              {s.paragraphs.map((p) => (
                <p key={p} className="text-[16.5px] leading-[1.65] text-muted"><InlineLinks text={p} /></p>
              ))}
              {s.table && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse text-[15px]">
                    <thead>
                      <tr className="border-b-2 border-ink">
                        {s.table.head.map((h) => (
                          <th key={h} className="py-3 pr-6 text-left font-mono text-[11px] tracking-[0.14em] text-label uppercase">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {s.table.rows.map((row) => (
                        <tr key={row.join("|")}>
                          {row.map((cell, i) => (
                            <td key={i} className={`py-4 pr-6 ${i === 0 ? "font-medium text-ink" : "text-muted"}`}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        ))}

        <SectorBlockSection slug={page.slug} />

        {page.faq && (
          <section className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 py-[56px] md:py-[72px]">
            <h2 className={`max-w-[22ch] ${H2_CLASS}`}>Questions fréquentes</h2>
            <div className="grid max-w-[68ch] content-start gap-6">
              {page.faq.map((item) => (
                <div key={item.question}>
                  <h3 className="mb-2 font-bold tracking-[-0.01em]">{item.question}</h3>
                  <p className="text-[15.5px] leading-[1.65] text-muted">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {page.cta && (
        <section className="bg-ink text-white">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-[clamp(20px,4vw,28px)] py-20 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="mb-3 text-[clamp(24px,3vw,36px)] font-bold leading-[1.2] tracking-[-0.02em]">{page.cta.title}</p>
              <p className="max-w-[60ch] text-[15px] leading-[1.6] text-white/60">{page.cta.text}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/#commander" className="rounded-[2px] bg-accent px-[26px] py-[15px] text-center text-[15px] font-semibold text-white hover:bg-accent-dark">
                Commander une course
              </Link>
              <a href={`tel:${PHONE_TEL}`} className="rounded-[2px] border border-white/22 px-[26px] py-[15px] text-center text-[15px] font-semibold text-white hover:border-white">
                {PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
