/**
 * app/zones/page.tsx
 * Hub des zones géographiques couvertes par ONE CONNEXION.
 */
import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import QuickOrderBar from "@/components/QuickOrderBar";
import { SITE_URL } from "@/lib/site-content";
import DeptCards from "@/components/sections/DeptCards";
import { hubServiceSchema } from "@/lib/service-schema";

export const metadata: Metadata = {
  title: { absolute: "Coursier Paris, 92, 93, 94 et Île-de-France : zones de livraison" },
  description:
    "Coursier à Paris, en petite et grande couronne et à La Défense. Enlèvement en moins de 45 min, 7j/7, prix affiché avant de commander.",
  alternates: { canonical: "/zones" },
};

const FAQ = [
  {
    q: "En combien de temps un coursier vient-il chercher l'envoi ?",
    a: "À Paris, en petite couronne (92, 93, 94) et à La Défense, l'enlèvement se fait en moins de 45 minutes, 7j/7 de 8h à 23h, sous réserve de disponibilité au moment de la commande. En grande couronne (77, 78, 91, 95), l'enlèvement est planifié selon la distance, et le délai vous est confirmé à la commande.",
  },
  {
    q: "Une fois l'envoi pris en charge, quel est le délai de livraison ?",
    a: "Il dépend de la formule : Normal sous 3 h, Urgent sous 1 h 30, Super sous 1 h, à Paris et en petite couronne. En grande couronne, le délai est calculé selon le trajet réel. Si l'envoi doit arriver avant une heure précise, dites-le à la commande : nous confirmons la faisabilité avant d'engager la course.",
  },
  {
    q: "Jusqu'où s'étend la zone desservie ?",
    a: "Paris et les sept autres départements d'Île-de-France : Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne, Seine-et-Marne, Yvelines, Essonne et Val-d'Oise, aéroports de Roissy et d'Orly compris. Les adresses hors Île-de-France ne sont pas desservies.",
  },
  {
    q: "Quel tarif s'applique à une course entre deux zones ?",
    a: "Celui de la zone la plus éloignée entre l'enlèvement et la livraison. Une course de Paris vers Boulogne-Billancourt suit le tarif de la petite couronne, une course vers Versailles celui de la grande couronne. Le prix exact s'affiche avant de commander.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Zones", item: `${SITE_URL}/zones` },
  ],
};

const ZONES = [
  {
    dept: "75",
    name: "Paris intramuros",
    desc: "Les 20 arrondissements, scooters dédiés, enlèvement en moins de 45 min.",
    href: "/zones/paris",
    tag: "Standard",
    tagColor: "bg-ink text-white",
  },
  {
    dept: "92",
    name: "La Défense & Hauts-de-Seine",
    desc: "Nanterre, Neuilly, Boulogne, Levallois et tout le 92 au tarif standard.",
    href: "/zones/la-defense",
    tag: "Standard",
    tagColor: "bg-ink text-white",
  },
  {
    dept: "93",
    name: "Seine-Saint-Denis",
    desc: "Saint-Denis, Montreuil, Pantin, Aubervilliers et tout le 93.",
    href: "/zones/petite-couronne",
    tag: "Standard",
    tagColor: "bg-ink text-white",
  },
  {
    dept: "94",
    name: "Val-de-Marne",
    desc: "Vincennes, Créteil, Ivry, Saint-Mandé et tout le 94. Siège One Connexion.",
    href: "/zones/petite-couronne",
    tag: "Standard",
    tagColor: "bg-ink text-white",
  },
  {
    dept: "77",
    name: "Seine-et-Marne",
    desc: "Melun, Marne-la-Vallée, Meaux - dès 59 € TTC selon la distance.",
    href: "/zones/grande-couronne",
    tag: "Dès 59 € TTC",
    tagColor: "bg-line text-ink",
  },
  {
    dept: "78",
    name: "Yvelines",
    desc: "Versailles, Saint-Quentin-en-Yvelines - dès 62 € TTC selon la distance.",
    href: "/zones/grande-couronne",
    tag: "Dès 62 € TTC",
    tagColor: "bg-line text-ink",
  },
  {
    dept: "91",
    name: "Essonne",
    desc: "Évry-Courcouronnes, Massy, Palaiseau - dès 62 € TTC selon la distance.",
    href: "/zones/grande-couronne",
    tag: "Dès 62 € TTC",
    tagColor: "bg-line text-ink",
  },
  {
    dept: "95",
    name: "Val-d'Oise",
    desc: "Cergy-Pontoise, Argenteuil, Roissy-CDG - dès 60 € TTC selon la distance.",
    href: "/zones/grande-couronne",
    tag: "Dès 60 € TTC",
    tagColor: "bg-line text-ink",
  },
];

export default function ZonesPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd
        data={hubServiceSchema({
          path: "/zones",
          name: "Coursier moto express en Île-de-France",
          description: "Course dédiée par envoi, sans regroupement, avec prise en charge en moins de 45 minutes et suivi en direct.",
          areaName: "Île-de-France",
          withOffer: true,
        })}
      />

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-20 pt-16">
          <nav aria-label="Fil d'Ariane" className="mb-8 font-mono text-[11px] tracking-[0.16em] text-white/40 uppercase">
            <Link href="/" className="hover:text-white">Accueil</Link>
            <span className="px-2 text-white/25">›</span>
            <span className="text-white/70">Zones de livraison</span>
          </nav>
          <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
            <span className="h-px w-6 bg-accent" />
            Couverture géographique
          </div>
          <h1 className="mb-6 max-w-[20ch] text-balance text-[clamp(36px,5vw,64px)] font-bold leading-[1.05] tracking-[-0.035em]">
            Zones de livraison en Île-de-France
          </h1>
          <p className="max-w-[58ch] text-pretty text-[17px] leading-[1.6] text-white/66">
            Paris intramuros, petite couronne et grande couronne sont couverts
            sans rupture de charge. Une seule coordination, une seule facturation,
            le même niveau d'exigence partout.
          </p>
          <p className="mt-4 max-w-[58ch] text-pretty text-[17px] leading-[1.6] text-white/66">
            Zone par zone : à Paris, en petite couronne et à La Défense, l&apos;enlèvement se fait en moins de
            45 minutes ; en grande couronne, il est planifié selon la distance et confirmé à la commande. Le prix
            s&apos;affiche avant de commander, 7j/7 de 8h à 23h.
          </p>

          <div className="mt-8">
            <QuickOrderBar />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ZONES.map((z) => (
            <Link
              key={z.dept}
              href={z.href}
              className="flex flex-col gap-3 rounded-[4px] border border-line bg-paper-card p-6 hover:border-ink"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-accent text-[13px] font-bold text-white">
                  {z.dept}
                </div>
                <span className={`rounded-[2px] px-2.5 py-1 text-[11px] font-bold ${z.tagColor}`}>{z.tag}</span>
              </div>
              <h2 className="font-bold tracking-[-0.01em] text-ink">{z.name}</h2>
              <p className="text-[13px] leading-[1.55] text-muted">{z.desc}</p>
              <div className="mt-auto font-mono text-[11px] tracking-[0.1em] text-accent-dark uppercase">Voir la zone →</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Guide par besoin */}
      <section className="bg-paper">
        <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
          <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">
            Quel service selon votre zone
          </div>
          <h2 className="mb-12 max-w-[28ch] text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]">
            Guide des zones par besoin
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                zone: "Paris Intramuros",
                dept: "75",
                budget: "A partir de 28 euros TTC",
                delai: "moins de 45 min enlèvement",
                ideal: "Plis urgents, documents sensibles, e-commerce premium",
                exemple: "Livrer contrat signé avant 18h en 2h"
              },
              {
                zone: "Petite Couronne",
                dept: "92, 93, 94",
                budget: "39 € TTC, puis 2 €/km au-delà de 8 km",
                delai: "moins de 45 min enlèvement",
                ideal: "Transport médical, logistique B2B, multisite parisiens",
                exemple: "Enlever prélèvements biologiques Vitry et livrer Créteil en moins de 1h"
              },
              {
                zone: "La Défense & Hauts-de-Seine",
                dept: "92",
                budget: "39 € TTC, puis 2 €/km au-delà de 8 km",
                delai: "moins de 45 min enlèvement",
                ideal: "Livraisons inter-tours, documents confidentiels, démarches RH",
                exemple: "Distribuer dossier candidature entre tours de La Défense"
              },
              {
                zone: "Grande Couronne",
                dept: "77, 78, 91, 95",
                budget: "À partir de 59 € TTC",
                delai: "enlèvement planifié selon la distance",
                ideal: "Livraisons moins urgentes, zones éloignées",
                exemple: "Enlever échantillons Évry et livrer Versailles en 2h"
              }
            ].map((item) => (
              <div key={item.zone} className="rounded-[4px] border border-line bg-paper-card p-6">
                <div className="mb-3 flex items-start justify-between">
                  <h3 className="font-bold text-ink">{item.zone}</h3>
                  <span className="rounded-[2px] bg-ink px-2.5 py-1 font-mono text-[11px] font-bold text-white">
                    {item.dept}
                  </span>
                </div>
                <dl className="grid grid-cols-[88px_1fr] gap-x-4 gap-y-2.5 border-t border-line pt-4 text-[14.5px] leading-[1.5]">
                  <dt className="font-semibold text-ink">Budget</dt>
                  <dd className="text-muted">{item.budget}</dd>
                  <dt className="font-semibold text-ink">Délai</dt>
                  <dd className="text-muted">{item.delai}</dd>
                  <dt className="font-semibold text-ink">Idéal pour</dt>
                  <dd className="text-muted">{item.ideal}</dd>
                  <dt className="font-semibold text-ink">Exemple</dt>
                  <dd className="text-muted">{item.exemple}</dd>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Toutes les communes desservies, avec lien vers leur page dédiée */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-[88px]">
        <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
          <span className="h-px w-6 bg-accent" />
          Villes desservies
        </div>
        <h2 className="mb-10 max-w-[24ch] text-balance text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]">
          Une page pour chaque ville, petite et grande couronne.
        </h2>
        <DeptCards depts={["92", "93", "94", "77", "78", "91", "95"]} />
      </section>

      {/* FAQ : délais et limites de zone */}
      <section className="border-t border-line bg-paper">
        <div className="mx-auto max-w-[800px] px-[clamp(20px,4vw,28px)] py-[72px]">
          <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">Questions fréquentes</div>
          <h2 className="mb-10 text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]">
            Délais et limites de zone
          </h2>
          <div className="flex flex-col gap-4">
            {FAQ.map((faq) => (
              <div key={faq.q} className="rounded-[4px] border border-line bg-paper-card p-5">
                <h3 className="mb-2 text-[15.5px] font-bold text-ink">{faq.q}</h3>
                <p className="text-[14.5px] leading-[1.65] text-muted">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
