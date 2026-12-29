/**
 * app/guides/[slug]/page.tsx
 * Gabarit des guides pratiques, pré-rendu pour chaque slug de lib/guides.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import QuickOrderBar from "@/components/QuickOrderBar";
import GoogleReviewsBadge from "@/components/GoogleReviewsBadge";
import InlineLinks, { stripLinks } from "@/components/InlineLinks";
import { GUIDE_SLUGS, getGuide } from "@/lib/guides";
import { SITE_URL } from "@/lib/site-content";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return GUIDE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  const url = `/guides/${guide.slug}`;
  return {
    title: { absolute: guide.seoTitle },
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "ONE CONNEXION - Coursier B2B Paris & Île-de-France" }],
      title: guide.seoTitle,
      description: guide.description,
      url,
      type: "article",
      locale: "fr_FR",
    },
  };
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();

  const pageUrl = `${SITE_URL}/guides/${guide.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.description,
          inLanguage: "fr-FR",
          datePublished: guide.published,
          dateModified: guide.modified ?? guide.published,
          mainEntityOfPage: pageUrl,
          author: { "@id": `${SITE_URL}/#organization` },
          publisher: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
            { "@type": "ListItem", position: 3, name: guide.breadcrumb ?? guide.title, item: pageUrl },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: guide.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: stripLinks(item.answer) },
          })),
        }}
      />

        <section className="relative overflow-hidden border-b border-white/10 bg-ink text-white">
          {/* Même fond que le héros de l'accueil : photo fixe sur mobile, image sur ordinateur. */}
          <img src="/hero-phone.jpg" alt="" aria-hidden="true" className="absolute inset-0 z-0 h-full w-full object-cover object-[42%_center] md:hidden" />
          <img src="/hero-203401-poster.jpg" alt="" aria-hidden="true" className="absolute inset-0 z-0 hidden h-full w-full object-cover md:block" />
          <div className="absolute inset-0 z-0 bg-ink/70" />
          <div className="relative z-10 mx-auto max-w-[860px] px-[clamp(20px,4vw,28px)] pt-12 pb-10">
            <Link href="/guides" className="mb-5 inline-block text-[13px] text-white/60 hover:text-white">
              ← Tous les guides
            </Link>
            <h1 className="mb-5 text-[clamp(30px,3.8vw,44px)] font-bold leading-[1.1] tracking-[-0.03em]">
              {guide.h1}
            </h1>
            {guide.lead && <GoogleReviewsBadge className="mb-6" />}
            {guide.intro && <p className="text-[17px] leading-[1.6] text-white/70">{guide.intro}</p>}
            <div className="mt-8">
              <p className="mb-3 font-mono text-[11px] tracking-[0.16em] text-white/50 uppercase">Estimez le prix de votre course</p>
              <QuickOrderBar />
            </div>
          </div>
        </section>

        <article className="mx-auto max-w-[860px] px-[clamp(20px,4vw,28px)] py-14">
          {/* Résumé du guide : le héros ne garde que les avis et la commande. */}
          {guide.lead && (
            <div className="mb-12">
              <p className="mb-4 text-[16.5px] leading-[1.7] text-muted">
                <InlineLinks text={guide.lead.roles} />
              </p>
              <ul className="ml-5 list-disc space-y-2 text-[16.5px] leading-[1.7] text-muted">
                {guide.lead.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          )}
          {guide.sections.map((section) => (
            <section key={section.heading} className="mb-10">
              <h2 className="mb-4 text-[clamp(22px,2.6vw,28px)] font-bold tracking-[-0.02em] text-ink">
                {section.heading}
              </h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="mb-4 text-[16.5px] leading-[1.7] text-muted">
                  <InlineLinks text={p} />
                </p>
              ))}
              {section.table?.prose && (
                <div className="my-6">
                  {/* Mobile : une carte par ligne, lisible sans défilement horizontal */}
                  <div className="flex flex-col gap-4 md:hidden">
                    {section.table.rows.map((row) => (
                      <div key={row[0]} className="rounded-xl border border-line bg-white p-4">
                        <p className="mb-3 font-semibold text-ink">{row[0]}</p>
                        <dl className="space-y-3 text-[15px] leading-[1.6]">
                          {row.slice(1).map((cell, i) => (
                            <div key={i}>
                              <dt className="font-mono text-[11px] tracking-[0.12em] text-label uppercase">{section.table!.head[i + 1]}</dt>
                              <dd className="text-muted">{cell}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    ))}
                  </div>
                  {/* Bureau : tableau classique, texte aligné à gauche */}
                  <div className="hidden md:block">
                    <table className="w-full border-collapse text-[15px] leading-[1.6]">
                      <thead>
                        <tr className="border-b-2 border-ink text-left">
                          {section.table.head.map((h) => (
                            <th key={h} scope="col" className="py-3 pr-4 font-mono text-[11px] font-normal tracking-[0.12em] text-label uppercase">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row) => (
                          <tr key={row[0]} className="border-b border-line align-top">
                            {row.map((cell, i) =>
                              i === 0 ? (
                                <th key={cell} scope="row" className="py-4 pr-4 text-left font-semibold text-ink">{cell}</th>
                              ) : (
                                <td key={i} className="py-4 pr-4 text-muted">{cell}</td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {section.table.note && (
                    <p className="mt-3 text-[13px] leading-[1.6] text-label">{section.table.note}</p>
                  )}
                </div>
              )}
              {section.table && !section.table.prose && (
                <div className="my-6">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] border-collapse text-[15px]">
                      <thead>
                        <tr className="border-b-2 border-ink text-left">
                          {section.table.head.map((h, i) => (
                            <th key={h} scope="col" className={`py-3 font-mono text-[11px] font-normal tracking-[0.12em] text-label uppercase ${i > 0 ? "pl-4 text-right" : ""}`}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row) => (
                          <tr key={row[0]} className="border-b border-line">
                            {row.map((cell, i) =>
                              i === 0 ? (
                                <th key={cell} scope="row" className="py-4 text-left font-semibold text-ink">{cell}</th>
                              ) : (
                                <td key={i} className="py-4 pl-4 text-right text-[18px] font-bold tabular-nums text-ink">{cell}</td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {section.table.note && (
                    <p className="mt-3 text-[13px] leading-[1.6] text-label">{section.table.note}</p>
                  )}
                </div>
              )}
              {section.list && (
                <ul className="ml-5 list-disc space-y-2 text-[16.5px] leading-[1.7] text-muted">
                  {section.list.map((item) => (
                    <li key={item}><InlineLinks text={item} /></li>
                  ))}
                </ul>
              )}
              {section.after && (
                <div className="mt-4">
                  {section.after.map((p) => (
                    <p key={p} className="mb-4 text-[16.5px] leading-[1.7] text-muted">
                      <InlineLinks text={p} />
                    </p>
                  ))}
                </div>
              )}
            </section>
          ))}

          <section className="mb-12">
            {/* H2 uniquement si le plan du guide le prévoit (faqHeading) ; sinon quatre H2 exactement. */}
            {guide.faqHeading ? (
              <h2 className="mb-5 text-[clamp(22px,2.6vw,28px)] font-bold tracking-[-0.02em] text-ink">
                Questions fréquentes
              </h2>
            ) : (
              <p className="mb-5 text-[clamp(22px,2.6vw,28px)] font-bold tracking-[-0.02em] text-ink">
                Questions fréquentes
              </p>
            )}
            <div className="flex flex-col gap-4">
              {guide.faq.map((item) => (
                <div key={item.question} className="rounded-[4px] border border-line bg-paper-card p-5">
                  <h3 className="mb-2 text-[16px] font-bold text-ink">{item.question}</h3>
                  <p className="text-[15px] leading-[1.65] text-muted"><InlineLinks text={item.answer} /></p>
                </div>
              ))}
            </div>
          </section>

          {guide.outro && (
            <section className="mb-12">
              {guide.outro.map((p) => (
                <p key={p} className="mb-4 text-[16.5px] leading-[1.7] text-muted">
                  <InlineLinks text={p} />
                </p>
              ))}
            </section>
          )}

          {guide.sources && (
            <section className="mb-12">
              <h2 className="mb-4 text-[clamp(22px,2.6vw,28px)] font-bold tracking-[-0.02em] text-ink">Sources</h2>
              <ul className="ml-5 list-disc space-y-2 text-[16.5px] leading-[1.7] text-muted">
                {guide.sources.map((item) => (
                  <li key={item}><InlineLinks text={item} /></li>
                ))}
              </ul>
            </section>
          )}

          {!guide.lead && (
          <div className="flex flex-col gap-3 rounded-[4px] bg-ink p-8 text-white sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[16px] font-semibold">Un envoi à organiser ? Prix affiché avant de commander.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={guide.service.href}
                className="flex items-center justify-center gap-2 rounded-[6px] border border-white/25 px-6 py-3 text-[14px] font-semibold hover:bg-white/10"
              >
                {guide.service.label}
              </Link>
              <Link
                href="/#commander"
                className="flex items-center justify-center gap-2 rounded-[6px] bg-accent px-6 py-3 text-[14px] font-bold text-white hover:bg-accent-dark"
              >
                Commander une course <ArrowRight size={15} />
              </Link>
            </div>
          </div>
          )}
        </article>
    </>
  );
}
