/**
 * app/zones/la-defense/page.tsx
 * Page locale La Défense. Requête visée : « coursier La Défense ».
 * Pas de prix sur cette page : ils vivent sur /tarifs.
 */
import QuickOrderBar from "@/components/QuickOrderBar";
import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import TrustBlock from "@/components/TrustBlock";
import { SITE_URL, PHONE_TEL, PHONE_DISPLAY } from "@/lib/site-content";
import { SERVICES } from "@/lib/services";
import { getZone } from "@/lib/zones/data";
import { MapPin } from "lucide-react";

const TITLE = "Coursier La Défense : enlèvement sous 45 min, 7j/7";
const DESCRIPTION =
  "Tours et sièges de La Défense : un coursier dédié par envoi, enlèvement sous 45 min, Paris centre en moins de 20 min. Suivi en direct.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/zones/la-defense" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "ONE CONNEXION - Coursier B2B Paris & Île-de-France" }],
    title: TITLE,
    description: DESCRIPTION,
    url: "/zones/la-defense",
    type: "website",
    locale: "fr_FR",
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Zones", item: `${SITE_URL}/zones` },
    { "@type": "ListItem", position: 3, name: "La Défense & 92", item: `${SITE_URL}/zones/la-defense` },
  ],
};

const VILLES = [
  "La Défense", "Nanterre", "Neuilly-sur-Seine", "Boulogne-Billancourt",
  "Levallois-Perret", "Issy-les-Moulineaux", "Clamart", "Châtillon",
  "Montrouge", "Antony", "Suresnes", "Puteaux",
  "Courbevoie", "Asnières-sur-Seine", "Colombes", "Gennevilliers",
];

const STATS = [
  { value: "< 45 min", label: "Enlèvement" },
  { value: "1 course", label: "Un envoi, sans regroupement" },
  { value: "7j/7", label: "De 8h à 23h" },
  { value: "92", label: "Dépt. couvert" },
];

const FAQ = [
  {
    q: "Quel est le délai de La Défense vers Paris centre ?",
    a: "Le temps de trajet moyen entre La Défense et Paris Centre est inférieur à 20 minutes en dehors des pointes de trafic, par l'A14, l'A86 ou le périphérique. L'enlèvement dans les tours se fait en moins de 45 minutes, sous réserve de disponibilité au moment de la commande.",
  },
  {
    q: "Quels sont vos horaires à La Défense ?",
    a: "Nous prenons en charge vos courses 7j/7, de 8h à 23h, sur tout le parvis de La Défense et dans les communes limitrophes (Courbevoie, Puteaux, Nanterre).",
  },
  {
    q: "Pouvez-vous transporter un pli confidentiel depuis La Défense ?",
    a: "Oui. Un pli confidentiel part en course dédiée, sans regroupement, et est remis en main propre au destinataire. Nos coursiers anticipent les procédures d'accueil des tours (badge, interlocuteur désigné), et le nom du destinataire comme l'heure de remise sont enregistrés.",
  },
  {
    q: "Peut-on regrouper la facturation des courses de notre entreprise ?",
    a: "Oui, avec un compte entreprise : les courses de vos collaborateurs sont regroupées et les factures se règlent sous 30 jours.",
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

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Coursier à La Défense",
  serviceType: "Coursier express B2B",
  url: `${SITE_URL}/zones/la-defense`,
  provider: { "@id": `${SITE_URL}/#organization` },
  areaServed: ["La Défense", "Courbevoie", "Nanterre"].map((name) => ({ "@type": "City", name })),
};

const H2 = "text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]";
const LINK = "font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark";

export default function ZonelaDefense() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema} />

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-20 pt-16">
          <nav aria-label="Fil d'Ariane" className="mb-8 font-mono text-[11px] tracking-[0.16em] text-white/40 uppercase">
            <Link href="/" className="hover:text-white">Accueil</Link>
            <span className="px-2 text-white/25">›</span>
            <Link href="/zones" className="hover:text-white">Zones</Link>
            <span className="px-2 text-white/25">›</span>
            <span className="text-white/70">La Défense & Hauts-de-Seine (92)</span>
          </nav>
          <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
            <span className="h-px w-6 bg-accent" />
            Zone couverte · Hauts-de-Seine 92
          </div>
          <h1 className="mb-6 max-w-[22ch] text-balance text-[clamp(36px,5vw,64px)] font-bold leading-[1.05] tracking-[-0.035em]">
            Coursier La Défense : une course dédiée dans le quartier d&apos;affaires
          </h1>
          <p className="max-w-[58ch] text-pretty text-[17px] leading-[1.6] text-white/66">
            La Défense concentre une densité exceptionnelle de sièges sociaux, de
            directions juridiques et de cabinets de conseil. One Connexion y
            envoie un coursier par envoi, qui va directement de l&apos;enlèvement
            à la remise.
          </p>
          <QuickOrderBar className="mt-10 max-w-[1000px]" />
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto grid max-w-[1240px] grid-cols-4 divide-x divide-white/10 px-[clamp(20px,4vw,28px)]">
            {STATS.map((s) => (
              <div key={s.label} className="flex min-w-0 flex-col items-center justify-center px-1 py-5 text-center md:py-8">
                <span className="text-[clamp(17px,4.6vw,30px)] font-bold leading-none text-white">{s.value}</span>
                <span className="mt-1.5 text-[9.5px] font-medium leading-[1.25] text-white/50 sm:text-[12px]">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 1. Tours et adresses ── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
          <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">Particularités du secteur</div>
          <h2 className={`mb-8 max-w-[24ch] ${H2}`}>Coursier La Défense : les tours et quartiers desservis</h2>
          <div className="grid gap-8 md:grid-cols-2 text-[15.5px] leading-[1.7] text-muted">
            <p>
              Le quartier d&apos;affaires de La Défense regroupe les sièges de nombreuses multinationales, des
              cabinets juridiques de grande taille et des directions financières soumises à des délais
              contractuels stricts. Les livraisons dans les tours exigent souvent une procédure d&apos;accueil
              spécifique (badge, interlocuteur désigné) que nos coursiers anticipent à chaque mission.
            </p>
            <p>
              Les motos routières de notre flotte (300–600cc) sont adaptées aux axes autoroutiers
              (A14, A86, périphérique) qui relient La Défense à Paris et aux autres pôles du 92.
              Le temps de trajet moyen La Défense ↔ Paris Centre est inférieur à 20 minutes en
              dehors des pointes de trafic.
            </p>
          </div>
          <p className="mt-8 max-w-[72ch] text-[15.5px] leading-[1.7] text-muted">
            Dans les tours, la remise suit les règles de chaque immeuble. L&apos;accès aux étages passe souvent par un
            badge visiteur délivré à l&apos;accueil : indiquez à la commande la tour, l&apos;étage et le nom du
            destinataire, pour que l&apos;accueil soit prévenu. Selon l&apos;immeuble, le pli est remis au service
            courrier ou en main propre au destinataire désigné ; précisez-le, et le nom de la personne qui reçoit est
            enregistré dans les deux cas. Le temps d&apos;attente à l&apos;accueil fait partie de la course : le
            coursier reste avec l&apos;envoi jusqu&apos;à la remise. Depuis La Défense, une course vers Paris démarre à
            39 € TTC en Normal, le tarif de la petite couronne.
          </p>

          <p className="mb-6 mt-14 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">
            Le quartier et les communes voisines
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {VILLES.map((v) => {
              const slug = v.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');
              const inner = (
                <>
                  <MapPin size={12} className="shrink-0 text-accent" />
                  <span className="text-[13px] text-muted hover:text-ink">{v}</span>
                </>
              );
              const box = "flex items-center gap-2 rounded-[4px] border border-line bg-paper-card px-3 py-2.5";
              // Lien uniquement si la ville a une page dédiée (sinon 404).
              return slug !== "la-defense" && getZone(slug) ? (
                <Link key={v} href={`/zones/${slug}`} className={`${box} transition-colors hover:border-accent`}>{inner}</Link>
              ) : (
                <div key={v} className={box}>{inner}</div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Délais depuis La Défense ── */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
        <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">Délais</div>
        <h2 className={`mb-8 max-w-[28ch] ${H2}`}>Délais depuis La Défense vers Paris et la petite couronne</h2>
        <div className="grid max-w-[72ch] gap-5 text-[15.5px] leading-[1.7] text-muted">
          <p>
            Le temps de trajet moyen entre La Défense et Paris Centre est inférieur à 20 minutes en dehors des
            pointes de trafic. Nos motos routières empruntent l&apos;A14, l&apos;A86 et le périphérique, là où une
            camionnette reste prise dans les bouchons. L&apos;enlèvement dans les tours se fait en moins de 45
            minutes, 7j/7 de 8h à 23h, sous réserve de disponibilité au moment de la commande, puis la course part
            directement vers le destinataire.
          </p>
          <p>
            Vers la petite couronne, la logique est la même : un coursier, un envoi, un trajet direct. Courbevoie,
            Puteaux, Nanterre et Neuilly-sur-Seine sont à quelques minutes ; pour les autres communes des
            Hauts-de-Seine, du Val-de-Marne et de la Seine-Saint-Denis, voyez notre page{" "}
            <Link href="/zones/petite-couronne" className={LINK}>coursier banlieue Paris</Link>. Le délai de
            livraison dépend de la formule choisie : Normal sous 3 h, Urgent sous 1 h 30, Super sous 1 h. Le prix
            de chaque course s&apos;affiche avant la commande et figure sur la page{" "}
            <Link href="/tarifs" className={LINK}>tarif coursier Paris</Link>. Pour des courses régulières depuis
            vos bureaux, un{" "}
            <Link href="/services/compte-entreprise" className={LINK}>compte entreprise</Link> regroupe les courses
            de vos collaborateurs, avec des factures à régler sous 30 jours.
          </p>
        </div>
      </section>

      {/* ── 2. Ce que nous transportons ── */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
        <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">Nos prestations dans le 92</div>
        <h2 className={`mb-4 ${H2}`}>Ce que nous transportons à La Défense</h2>
        <p className="mb-10 max-w-[62ch] text-[15.5px] leading-[1.7] text-muted">
          Contrats, dossiers entre sièges, pièces pour une direction juridique :
          un document sensible part en{" "}
          <Link href="/services/plis-confidentiels" className={LINK}>pli confidentiel</Link>,
          remis en main propre.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <Link
              key={s.slug}
              href={`/services/${s.slug}`}
              className="flex flex-col gap-2 rounded-[4px] border border-line bg-paper-card p-6 hover:border-ink transition-colors"
            >
              <div className="font-mono text-[11px] tracking-[0.14em] text-label uppercase">{s.card.tag}</div>
              <h3 className="font-bold tracking-[-0.01em]">{s.card.title}</h3>
              <p className="text-[13.5px] leading-[1.55] text-muted flex-1">{s.card.body}</p>
              <div className="mt-4 font-mono text-[11px] tracking-[0.1em] text-accent-dark uppercase">Voir →</div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 3. Organiser une course ── */}
      <section className="bg-paper border-t border-line">
        <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
          <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase text-center">Processus simple</div>
          <h2 className={`mb-12 text-center ${H2}`}>Organiser une course à La Défense</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { num: "01", title: "Demande immédiate", desc: "Contactez-nous par téléphone ou par le formulaire, avec la tour, l'étage et le nom du destinataire." },
              { num: "02", title: "Prise en charge rapide", desc: "Un coursier dédié se présente à l'adresse indiquée (La Défense, Nanterre, etc.) en moins de 45 minutes." },
              { num: "03", title: "Suivi & Confirmation", desc: "Suivez l'avancement de votre course en ligne et retrouvez la preuve de remise une fois le pli remis en main propre." }
            ].map((step) => (
              <div key={step.num} className="flex flex-col items-center text-center p-6 bg-paper-card rounded-[4px] border border-line shadow-sm">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-[16px] font-bold text-white shadow-md">
                  {step.num}
                </div>
                <h3 className="mb-3 text-[18px] font-bold text-ink">{step.title}</h3>
                <p className="text-[14.5px] leading-[1.6] text-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. La Défense et l'Île-de-France ── */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
        <h2 className={`mb-6 max-w-[28ch] ${H2}`}>Zones proches</h2>
        <p className="max-w-[66ch] text-[15.5px] leading-[1.7] text-muted">
          Depuis La Défense, nos courses rejoignent toute l&apos;Île-de-France, en
          course dédiée. Pour vos envois dans la capitale, voyez notre page{" "}
          <Link href="/zones/paris" className={LINK}>coursier Paris</Link>. Pour des
          courses régulières depuis vos bureaux,{" "}
          <Link href="/contact" className={LINK}>demander un devis</Link>.
        </p>
      </section>

      {/* ── FAQ (sans H2 : hors plan) ── */}
      <section className="bg-paper border-t border-line">
        <div className="mx-auto max-w-[800px] px-[clamp(20px,4vw,28px)] py-[72px]">
          <div className="mb-10 text-center">
            <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">Foire Aux Questions</div>
            <p className={H2}>Vos questions sur la livraison à La Défense</p>
          </div>
          <div className="flex flex-col gap-4">
            {FAQ.map((faq, i) => (
              <div key={i} className="rounded-[4px] border border-line bg-paper-card p-5 hover:border-accent/30 transition-colors">
                <h3 className="mb-2 text-[15.5px] font-bold text-ink">{faq.q}</h3>
                <p className="text-[14.5px] leading-[1.65] text-muted">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA (sans H2 : hors plan) ── */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="mb-3 text-[clamp(24px,3vw,36px)] font-bold leading-[1.2] tracking-[-0.02em]">
                Une course dans le 92 maintenant ?
              </p>
              <p className="text-[15px] text-white/60">Enlèvement en moins de 45 minutes, 7j/7 de 8h à 23h.</p>
            </div>
            <a href={`tel:${PHONE_TEL}`} className="rounded-[4px] bg-accent px-8 py-4 text-center text-[15px] font-bold text-white hover:bg-accent-dark">
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </section>
      <TrustBlock />
    </>
  );
}
