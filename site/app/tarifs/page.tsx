/**
 * app/tarifs/page.tsx
 * Page tarifaire ONE CONNEXION. Requête visée : « tarif coursier Paris ».
 * « prix coursier Paris » appartient au guide /guides/prix-coursier-express-paris.
 */
import HeroBackdrop from "@/components/HeroBackdrop";
import FaqAccordion from "@/components/FaqAccordion";
import { HERO_IMAGES } from "@/lib/hero-images";
import type { Metadata } from "next";
import Link from "next/link";
import { stripLinks } from "@/components/InlineLinks";
import JsonLd from "@/components/JsonLd";
import QuickOrderBar from "@/components/QuickOrderBar";
import { SITE_URL, PHONE_DISPLAY, PHONE_TEL } from "@/lib/site-content";
import { CheckCircle2, Clock, MapPin, Shield } from "lucide-react";
import { EVENING_START_HOUR, EVENING_SURCHARGE_TTC, gridPrice, pcKmPrice, PC_INCLUDED_KM, splitTTC } from "@/lib/pricing";

// 31,5 → « 31,50 € », 42 → « 42 € »
const euro = (n: number) =>
  `${n.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} €`;

const TITLE = "Tarif coursier Paris dès 28 € TTC : grille et prix au km";
const DESCRIPTION =
  "Tarif coursier à Paris dès 28 € TTC, puis 39 € TTC en petite couronne et 2 € par km au-delà de 8 km. Grille complète et exemples de courses.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/tarifs" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "ONE CONNEXION - Coursier B2B Paris & Île-de-France" }],
    title: TITLE,
    description: DESCRIPTION,
    url: "/tarifs",
    type: "website",
    locale: "fr_FR",
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Tarifs", item: `${SITE_URL}/tarifs` },
  ],
};

const FAQ = [
  {
    q: "Combien coûte une course dans Paris intra-muros ?",
    a: `Les prix de la grille s’appliquent pour un enlèvement et une livraison dans Paris. Le montant exact selon le délai choisi s’affiche avant de valider la commande. Voir notre page [coursier Paris](${SITE_URL}/zones/paris).`,
  },
  {
    q: "Y a-t-il un supplément pour la banlieue ?",
    a: "En petite couronne, 8 km de route sont inclus dans le prix de base, puis le tarif au km de la grille s’applique. En grande couronne, le prix dépend de la distance depuis Paris et s’affiche avant la commande. Le détail est dans la grille en tête de page.",
  },
  {
    q: "Existe-t-il un tarif de soirée ou du dimanche ?",
    a: "Le service est ouvert 7j/7 de 8 h à 23 h, sans grille distincte le dimanche. Pour un enlèvement dès 20 h, un supplément soirée de 12 € TTC s’ajoute une seule fois à la course. Il s’affiche dans le prix avant de valider la commande. Pour une demande en dehors de nos horaires, contactez-nous avant de commander.",
  },
  {
    q: "Comment fonctionne la facturation mensuelle pour une entreprise ?",
    a: "Avec un compte entreprise, vos courses sont regroupées et facturées chaque mois : tarif dégressif selon le volume mensuel, factures réglées sous 30 jours.",
  },
  {
    q: "Qu’est-ce qui est inclus dans le prix ?",
    a: "La course dédiée, l’enlèvement, le suivi en ligne et la remise en main propre avec preuve horodatée. La TVA de 20 % est incluse dans le prix TTC, et le poids ne change pas le prix jusqu’à 18 kg.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: stripLinks(a) },
  })),
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Courses de coursier moto à Paris et en Île-de-France",
  serviceType: "Coursier express B2B",
  url: `${SITE_URL}/tarifs`,
  provider: { "@id": `${SITE_URL}/#organization` },
  areaServed: { "@type": "AdministrativeArea", name: "Île-de-France" },
  offers: (
    [
      ["Course Normale 3 h à Paris", "standard"],
      ["Course Urgente 1 h 30 à Paris", "urgent"],
      ["Course Super 1 h à Paris", "flash"],
    ] as const
  ).map(([name, level]) => ({
    "@type": "Offer",
    name,
    price: String(gridPrice(level, 0)),
    priceCurrency: "EUR",
    url: `${SITE_URL}/tarifs`,
    priceSpecification: {
      "@type": "PriceSpecification",
      price: String(gridPrice(level, 0)),
      priceCurrency: "EUR",
      valueAddedTaxIncluded: true,
    },
  })),
};

const linkClass = "font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark";

const GRID_LEVELS = [
  { level: "standard", name: "Normal", delay: "3 h" },
  { level: "urgent", name: "Urgent", delay: "1 h 30" },
  { level: "flash", name: "Super", delay: "1 h" },
] as const;

const GRID_ZONES = [
  { zone: 0, name: "Paris", dept: "75" },
  { zone: 1, name: "Petite couronne", dept: "92, 93, 94" },
  { zone: 2, name: "Grande couronne", dept: "77, 78, 91, 95" },
] as const;

const COMPARISON = [
  { label: "Prix à Paris", shared: "7 à 49 € TTC", dedicated: `dès ${euro(gridPrice("standard", 0))} TTC` },
  { label: "Trajet", shared: "Envois groupés", dedicated: "Un seul envoi" },
  { label: "Enlèvement", shared: "Selon la tournée", dedicated: "En moins de 45\u00a0min" },
  { label: "Suivi", shared: "Variable", dedicated: "En direct" },
  { label: "Remise", shared: "Variable", dedicated: "Preuve horodatée" },
];

// Exemple petite couronne : prix de base, puis chaque km au-delà des km compris.
const EXAMPLE_KM = 15;
const pcExample = (level: (typeof GRID_LEVELS)[number]["level"]) =>
  gridPrice(level, 1) + (EXAMPLE_KM - PC_INCLUDED_KM) * pcKmPrice(level);

const FACTORS = [
  {
    icon: MapPin,
    title: "Distance & zone",
    desc: "La zone la plus éloignée entre l'enlèvement et la livraison détermine le tarif. Plus la distance est grande, plus le prix suit la zone correspondante dans la grille.",
  },
  {
    icon: Clock,
    title: "Délai demandé",
    desc: (
      <>
        Course immédiate, course planifiée sur créneau défini ou navette régulière : le délai module le tarif.
        Choisissez Normal, Urgent ou Super selon votre urgence. Besoin d&apos;un créneau plus court ? Découvrez
        notre{" "}
        <Link href={`${SITE_URL}/services/coursier-urgent-paris`} className={linkClass}>
          coursier urgent à Paris
        </Link>
        .
      </>
    ),
  },
  {
    icon: Shield,
    title: "Même tarif pour tout colis",
    desc: "Pli confidentiel, dossier, prélèvement médical ou colis jusqu'à 18 kg : le prix est le même, sans supplément de confidentialité ni de poids dans cette limite. Seules la zone et le délai le font varier.",
  },
  {
    icon: CheckCircle2,
    title: "Volume mensuel",
    desc: "Avec un compte entreprise, vos courses sont regroupées sur une facturation mensuelle, avec un tarif dégressif selon le volume mensuel. Les factures se règlent sous 30 jours.",
  },
];

const FORMULES = [
  {
    name: "Course à la demande",
    tag: "Ponctuel",
    tagColor: "bg-accent/10 text-accent",
    price: "Prix instantané",
    priceNote: "affiché avant de commander",
    items: [
      "Enlèvement en moins de 45 min",
      "Suivi en ligne de chaque course",
      "Preuve de livraison horodatée",
      "Course dédiée, sans regroupement",
      "Paiement à la course",
    ],
    cta: "Commander une course",
    href: `${SITE_URL}/#commander`,
    highlight: false,
  },
  {
    name: "Compte entreprise",
    tag: "Recommandé",
    tagColor: "bg-accent text-white",
    price: "Grille officielle",
    priceNote: "factures à régler sous 30 jours",
    items: [
      "Ouverture du compte immédiate",
      "Plusieurs comptes avec le même SIRET",
      "Chaque compte suit ses propres courses",
      "Factures à régler sous 30 jours",
      "Tarif dégressif selon volume",
    ],
    cta: "Ouvrir un compte",
    href: `${SITE_URL}/inscription`,
    highlight: true,
  },
];

export default function TarifsPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={serviceSchema} />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-ink text-white">
        <HeroBackdrop src={HERO_IMAGES["tarifs"].src} />
        <div className="relative mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-20 pt-16">
          <nav aria-label="Fil d'Ariane" className="mb-8 font-mono text-[11px] tracking-[0.16em] text-white/40 uppercase">
            <Link href="/" className="hover:text-white">Accueil</Link>
            <span className="px-2 text-white/25">›</span>
            <span className="text-white/70">Tarifs</span>
          </nav>
          <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
            <span className="h-px w-6 bg-accent" />
            Tarification
          </div>
          <h1 className="mb-6 max-w-[22ch] text-balance text-[clamp(36px,5vw,64px)] font-bold leading-[1.05] tracking-[-0.035em]">
            Tarif coursier Paris : notre grille de prix
          </h1>
          <p className="max-w-[58ch] text-pretty text-[17px] leading-[1.6] text-white/66">
            Dans Paris, une course coûte {euro(gridPrice("standard", 0))} TTC en Normal 3 h, et jusqu&apos;à{" "}
            {euro(gridPrice("flash", 0))} TTC en Super 1 h. En petite couronne, le prix démarre à{" "}
            {euro(gridPrice("standard", 1))} TTC, avec {PC_INCLUDED_KM} km de route compris, puis{" "}
            {euro(pcKmPrice("standard"))} TTC par km en plus. Voici la grille complète et des exemples de courses.
          </p>

          <div className="mt-8">
            <QuickOrderBar />
          </div>
        </div>
      </section>

      {/* ── 2. Grille ── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
          <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">
            Grille
          </div>
          <h2 className="mb-8 text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]">
            Tarif coursier Paris : la grille complète
          </h2>
          <p className="mb-10 max-w-[60ch] text-[15.5px] leading-[1.7] text-muted">
            Trois délais : Normal, Urgent et Super. Une seule grille, lisible en un coup d&apos;œil. Le prix
            exact s&apos;affiche avant de valider votre commande, dès que vous saisissez les adresses et le
            délai. Pour comprendre d&apos;où vient chaque montant, lisez notre guide pour{" "}
            <Link href={`${SITE_URL}/guides/prix-coursier-express-paris`} className={linkClass}>
              comprendre le prix d&apos;une course express
            </Link>
            .
          </p>
          {/* Tableau simple : 3 délais en colonnes, 3 zones en lignes. Sur téléphone, le nom de la zone
              passe en bandeau au-dessus de ses 3 prix (les rôles ARIA gardent la structure du tableau). */}
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-lg">
            <table role="table" className="block w-full border-collapse text-center text-ink sm:table sm:table-fixed">
              <thead role="rowgroup" className="block sm:table-header-group">
                <tr role="row" className="grid grid-cols-3 bg-accent-dark text-white sm:table-row">
                  <th role="columnheader" scope="col" className="hidden w-[25%] px-6 text-left text-[17px] font-semibold sm:table-cell">
                    Prix TTC
                  </th>
                  {GRID_LEVELS.map(({ level, name, delay }, i) => (
                    <th
                      key={level}
                      role="columnheader"
                      scope="col"
                      className={`py-4 sm:border-l sm:border-white/30 sm:py-6 ${i ? "border-l border-white/30" : ""}`}
                    >
                      <span className="block text-[15px] font-semibold sm:text-[18px]">{name}</span>{" "}
                      <span className="block whitespace-nowrap text-[26px] font-bold leading-tight tracking-[-0.03em] sm:text-[34px]">
                        {delay}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup" className="block sm:table-row-group">
                {GRID_ZONES.map(({ zone, name, dept }) => (
                  <tr key={name} role="row" className="grid grid-cols-3 sm:table-row sm:border-t sm:border-line">
                    <th
                      role="rowheader"
                      scope="row"
                      className="col-span-3 flex items-baseline justify-between bg-paper px-4 py-3 text-left sm:table-cell sm:px-6 sm:py-8"
                    >
                      <span className="text-[18px] font-bold leading-tight tracking-[-0.02em] sm:block sm:text-[20px]">{name}</span>{" "}
                      <span className="text-[14px] font-normal text-muted sm:mt-1 sm:block">{dept}</span>
                    </th>
                    {GRID_LEVELS.map(({ level }, i) => {
                      const price = gridPrice(level, zone);
                      return (
                        <td key={level} role="cell" className={`py-5 sm:border-l sm:border-line sm:py-8 ${i ? "border-l border-line" : ""}`}>
                          {zone !== 0 && <span className="block text-[14px] text-muted">dès</span>}{" "}
                          <span className="block whitespace-nowrap text-[26px] font-bold leading-tight tracking-[-0.05em] min-[360px]:text-[29px] sm:text-[32px] sm:tracking-[-0.04em] lg:text-[42px]">
                            {euro(price)}
                          </span>{" "}
                          {zone === 1 && (
                            <span className="block whitespace-nowrap text-[14px] font-semibold text-accent-dark sm:text-[15px]">
                              + {euro(pcKmPrice(level))}/km*
                            </span>
                          )}{" "}
                          <span className="mt-1 hidden whitespace-nowrap text-[14px] text-muted sm:block">
                            {euro(splitTTC(price).ht)} HT
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[14px] text-muted">Prix TTC. * Au-delà de {PC_INCLUDED_KM} km de route.</p>

          <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-[68ch] text-[15px] leading-[1.7] text-muted">
              <p className="mb-3 font-bold text-ink">Notes de la grille :</p>
              <ul className="list-disc space-y-2 pl-5 marker:text-accent">
                <li>
                  <strong className="text-ink">
                    Supplément soirée : {euro(EVENING_SURCHARGE_TTC)} TTC dès {EVENING_START_HOUR} h
                  </strong>
                  , ajouté une seule fois à la course.
                </li>
                <li>
                  <strong className="text-ink">Petite couronne :</strong> le prix de base couvre {PC_INCLUDED_KM} km de
                  route entre l&apos;enlèvement et la livraison. Au-delà, le prix au km indiqué dans la grille
                  s&apos;applique selon le délai choisi.
                </li>
                <li>
                  <strong className="text-ink">Grande couronne :</strong> le prix dépend de la distance depuis Paris et
                  s&apos;affiche avant la commande.
                </li>
                <li>Tarifs par course, TVA de 20 % comprise dans le prix TTC (HT = TTC ÷ 1,20).</li>
                <li>Compte entreprise : tarif dégressif selon le volume mensuel de courses.</li>
              </ul>
            </div>
            <a
              href={`tel:${PHONE_TEL}`}
              className="shrink-0 rounded-[4px] bg-accent px-6 py-3 text-center text-[14px] font-bold text-white transition-colors hover:bg-accent-dark"
            >
              Commander par téléphone : {PHONE_DISPLAY}
            </a>
          </div>

          <h3 className="mb-4 mt-12 text-[20px] font-bold tracking-[-0.02em]">Exemples de courses</h3>
          <ul className="grid max-w-[780px] gap-3 text-[15px] leading-[1.65] text-muted">
            <li>
              <strong className="text-ink">Dans Paris, en Normal 3 h :</strong> {euro(gridPrice("standard", 0))} TTC,
              soit {euro(splitTTC(gridPrice("standard", 0)).ht)} HT.
            </li>
            <li>
              <strong className="text-ink">Saint-Mandé → Paris 12e, en Normal 3 h :</strong>{" "}
              {euro(gridPrice("standard", 1))} TTC, le trajet reste dans les {PC_INCLUDED_KM} km compris.
            </li>
            <li>
              <strong className="text-ink">Petite couronne, {EXAMPLE_KM} km de route :</strong>{" "}
              {euro(pcExample("standard"))} TTC en Normal, {euro(pcExample("urgent"))} TTC en Urgent,{" "}
              {euro(pcExample("flash"))} TTC en Super.
            </li>
          </ul>
        </div>
      </section>

      {/* ── 1. Calcul du tarif ── */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
        <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">
          Calcul du tarif
        </div>
        <h2 className="mb-6 max-w-[24ch] text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]">
          Prix coursier Paris : ce qui fait varier le tarif
        </h2>
        <p className="mb-14 max-w-[68ch] text-[15.5px] leading-[1.7] text-muted">
          Deux critères font varier le prix d&apos;une course : la zone et le délai demandé. Le type d&apos;envoi
          ne change rien. Reportez-vous à la grille ci-dessus pour les montants de votre zone et de votre délai.
        </p>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {FACTORS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-accent/10">
                <Icon size={18} className="text-accent" strokeWidth={2} />
              </div>
              <h3 className="font-bold tracking-[-0.01em]">{title}</h3>
              <p className="text-[14px] leading-[1.65] text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Comparaison ── */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
        <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">
          Comparaison
        </div>
        <h2 className="mb-6 max-w-[28ch] text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]">
          Course dédiée ou plateforme mutualisée : ce que couvre le prix
        </h2>
        <div className="mb-8 overflow-hidden rounded-2xl border border-line bg-white shadow-lg">
          <table className="w-full table-fixed border-collapse text-center text-ink">
            <thead>
              <tr>
                <td className="w-[29%] bg-paper" />
                <th scope="col" className="bg-paper px-1 py-4 text-muted sm:py-6">
                  <span className="block text-[13px] font-semibold sm:text-[16px]">Plateforme</span>{" "}
                  <span className="block text-[15px] font-bold leading-tight tracking-[-0.02em] sm:text-[24px]">mutualisée</span>
                </th>
                <th scope="col" className="w-[38%] bg-accent-dark px-1 py-4 text-white sm:py-6">
                  <span className="block text-[13px] font-semibold sm:text-[16px]">Course dédiée</span>{" "}
                  <span className="block text-[15px] font-bold leading-tight tracking-[-0.02em] sm:text-[24px]">One Connexion</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {COMPARISON.map(({ label, shared, dedicated }) => (
                <tr key={label} className="h-[68px] sm:h-[76px]">
                  <th scope="row" className="pl-3 text-left text-[12px] font-bold tracking-[-0.02em] min-[360px]:text-[14px] sm:pl-6 sm:text-[17px]">
                    {label}
                  </th>
                  <td className="px-2 text-[14px] leading-snug text-muted sm:text-[17px]">{shared}</td>
                  <td className="bg-[#fdeae0] px-2 text-[15px] font-bold leading-snug sm:text-[19px]">{dedicated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-[68ch] text-[15.5px] leading-[1.7] text-muted">
          Une plateforme mutualisée regroupe plusieurs envois : le tarif unitaire est souvent plus bas, mais
          l&apos;heure d&apos;arrivée dépend des autres livraisons de la tournée. Pour un document sensible, un
          délai serré ou une pièce à produire en justice, la course dédiée reste le choix le plus sûr. Pour un
          volume régulier, le{" "}
          <Link href={`${SITE_URL}/services/compte-entreprise`} className={linkClass}>
            compte entreprise
          </Link>{" "}
          applique une grille dégressive selon le volume mensuel.
        </p>
      </section>

      {/* ── 3. Options ── */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-[72px]">
        <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">
          Options
        </div>
        <p className="mb-6 text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]">
          Options et suppléments
        </p>
        <p className="mb-14 max-w-[60ch] text-[15.5px] leading-[1.7] text-muted">
          Le délai Urgent coûte 1,5 fois le prix Normal, le Super 2 fois. Vous
          pouvez payer à la course ou ouvrir un compte entreprise, réglé sur
          facture à 30 jours. Pour une{" "}
          <Link href={`${SITE_URL}/services/coursier-urgent-paris`} className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark">course urgente à Paris</Link>, choisissez le délai Urgent ou Super.
        </p>
        <div className="grid gap-6 md:grid-cols-2 max-w-[780px]">
          {FORMULES.map((f) => (
            <div
              key={f.name}
              className={`flex flex-col rounded-[4px] border p-8 ${
                f.highlight
                  ? "border-accent bg-ink text-white"
                  : "border-line bg-paper-card"
              }`}
            >
              <div className="mb-6 flex items-start justify-between gap-3">
                <div>
                  <div className={`mb-2 inline-block rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.1em] uppercase ${f.tagColor}`}>
                    {f.tag}
                  </div>
                  <h3 className={`text-[18px] font-bold tracking-[-0.02em] ${f.highlight ? "text-white" : "text-ink"}`}>
                    {f.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className={`text-[17px] font-bold ${f.highlight ? "text-accent" : "text-ink"}`}>
                    {f.price}
                  </div>
                  <div className={`text-[11px] ${f.highlight ? "text-white/50" : "text-muted"}`}>
                    {f.priceNote}
                  </div>
                </div>
              </div>
              <ul className="mb-8 flex flex-col gap-3">
                {f.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      size={15}
                      className={`mt-0.5 shrink-0 ${f.highlight ? "text-accent" : "text-accent-dark"}`}
                      strokeWidth={2.5}
                    />
                    <span className={`text-[14px] leading-[1.5] ${f.highlight ? "text-white/80" : "text-muted"}`}>
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                href={f.href}
                className={`mt-auto rounded-[4px] px-6 py-3 text-center text-[13px] font-bold transition-colors ${
                  f.highlight
                    ? "bg-accent text-white hover:bg-accent-dark"
                    : "border border-ink bg-transparent text-ink hover:bg-ink hover:text-white"
                }`}
              >
                {f.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── Maillage interne (sans H2 : hors plan) ── */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-[72px]">
        <p className="mb-6 text-[clamp(22px,2.5vw,30px)] font-bold leading-[1.15] tracking-[-0.02em]">
          Le tarif selon votre besoin.
        </p>
        <ul className="grid max-w-[780px] gap-3 text-[15px] leading-[1.6] text-muted sm:grid-cols-2">
          <li><Link href={`${SITE_URL}/zones/paris`} className={linkClass}>Coursier Paris</Link> : les 20 arrondissements au tarif Paris</li>
          <li><Link href={`${SITE_URL}/services/plis-confidentiels`} className={linkClass}>Pli confidentiel</Link> : remise en main propre</li>
          <li><Link href={`${SITE_URL}/services/transport-medical`} className={linkClass}>Coursier médical</Link> : laboratoires et prélèvements</li>
          <li><Link href={`${SITE_URL}/services/livraison-e-commerce`} className={linkClass}>Livraison e-commerce</Link> : vos commandes en Île-de-France</li>
          <li><Link href={`${SITE_URL}/services/coursier-express-paris`} className={linkClass}>coursier express à Paris</Link> : enlèvement en moins de 45 min</li>
          <li><Link href={`${SITE_URL}/services/coursier-moto-paris`} className={linkClass}>Coursier moto</Link> : livraison en deux-roues</li>
          <li><Link href={`${SITE_URL}/guides/coursier-transport-sang-refrigere`} className={linkClass}>tarif coursier transport de sang réfrigéré</Link> : 28 € TTC à Paris, délais et conditions</li>
        </ul>
      </section>

      {/* ── FAQ ── */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-[72px]">
        <div className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">
          Questions fréquentes
        </div>
        <h2 className="mb-10 max-w-[24ch] text-[clamp(26px,3vw,38px)] font-bold leading-[1.1] tracking-[-0.03em]">
          Vos questions sur nos tarifs
        </h2>
        <FaqAccordion items={FAQ} />
      </section>

      {/* ── 4. Devis ── */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="mb-3 text-[clamp(24px,3vw,36px)] font-bold leading-[1.2] tracking-[-0.02em]">
                Comment obtenir un devis
              </h2>
              <p className="text-[15px] text-white/60">
                Devis sur demande. Pour des courses régulières ou un volume mensuel, écrivez-nous pour{" "}
                <Link href={`${SITE_URL}/contact`} className="font-medium text-white underline decoration-accent underline-offset-4 hover:text-accent">
                  demander un devis
                </Link>
                . Pour un{" "}
                <Link href={`${SITE_URL}/services/coursier-dimanche-paris`} className="font-medium text-white underline decoration-accent underline-offset-4 hover:text-accent">
                  coursier dimanche
                </Link>
                , contactez-nous en amont.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={`tel:${PHONE_TEL}`}
                className="rounded-[4px] bg-accent px-6 py-3.5 text-center text-[14px] font-bold text-white transition-colors hover:bg-accent-dark"
              >
                {PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
