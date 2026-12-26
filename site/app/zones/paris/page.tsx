/**
 * app/zones/paris/page.tsx
 * Page locale Paris intramuros. Requête visée : « coursier Paris ».
 * Les prix Paris figurent ici ; la grille complète est sur /tarifs. Banlieue →
 * /zones/petite-couronne, moto, express et urgent → pages /services : la page y renvoie.
 */
import QuickOrderBar from "@/components/QuickOrderBar";
import HeroBackdrop from "@/components/HeroBackdrop";
import { HERO_IMAGES } from "@/lib/hero-images";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import ZonesDiagram from "@/components/zones/ZonesDiagram";
import InlineLinks from "@/components/InlineLinks";
import JsonLd from "@/components/JsonLd";
import TrustBlock from "@/components/TrustBlock";
import { SITE_URL, PHONE_TEL, PHONE_DISPLAY } from "@/lib/site-content";
import { ArrowRight, CalendarDays, Clock, FileText, FlaskConical, Landmark, MapPin, Package, Phone, Shield, Shirt, Zap } from "lucide-react";

const TITLE = "Coursier Paris : enlèvement sous 45 min, dès 28 € TTC";
const DESCRIPTION =
  "Coursier Paris : course dédiée, enlèvement sous 45 min, prix affiché avant commande dès 28 € TTC. Commandez votre course.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/zones/paris" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "ONE CONNEXION - Coursier B2B Paris & Île-de-France" }],
    title: TITLE,
    description: DESCRIPTION,
    url: "/zones/paris",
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
    { "@type": "ListItem", position: 3, name: "Paris intramuros", item: `${SITE_URL}/zones/paris` },
  ],
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${SITE_URL}/zones/paris#service`,
  name: "Coursier - Paris intramuros",
  serviceType: "Coursier B2B",
  url: `${SITE_URL}/zones/paris`,
  provider: { "@id": `${SITE_URL}/#organization` },
  areaServed: { "@type": "City", name: "Paris" },
};

const FAQ_PARIS = [
  {
    q: "Quel est le prix d’un coursier à Paris ?",
    a: "Dans les 20 arrondissements, une course coûte 28 € TTC en Normal (3 h), 42 € TTC en Urgent (1 h 30) et 56 € TTC en Super (1 h). Dès 20 h, un supplément de soirée de 12 € TTC s’ajoute. Le prix exact s’affiche avant la commande.",
  },
  {
    q: "Combien de temps pour un pli urgent dans le 8e ?",
    a: "L’enlèvement se fait en moins de 45 minutes, sous réserve de disponibilité au moment de la commande. Le délai de livraison dépend de la formule : Normal 3 h, Urgent 1 h 30, Super 1 h.",
  },
  {
    q: "Intervenez-vous le samedi ?",
    a: "Oui, nous intervenons 7j/7 dans Paris.",
  },
  {
    q: "Que se passe-t-il si le destinataire est absent ?",
    a: "Le coursier vous appelle avant toute décision. Selon votre consigne, il patiente, remet le pli à une personne que vous désignez, ou le rapporte. Un pli confidentiel n’est jamais déposé en boîte aux lettres.",
  },
  {
    q: "Peut-on suivre la course ?",
    a: "Oui. L’avancement de chaque course est visible en ligne, et la remise est horodatée avec le nom du destinataire.",
  },
  {
    q: "Livrez-vous en banlieue ?",
    a: "Oui, en petite couronne (92, 93, 94) et en grande couronne (77, 78, 91, 95), avec la même flotte qu’à Paris. Le prix dépend du trajet et s’affiche avant la commande.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_PARIS.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

const ARRONDISSEMENTS = [
  ["1er", "Louvre, Châtelet"], ["2e", "Bourse"], ["3e", "Le Marais"], ["4e", "Île de la Cité"],
  ["5e", "Quartier Latin"], ["6e", "Saint-Germain"], ["7e", "Tour Eiffel"], ["8e", "Champs-Élysées"],
  ["9e", "Opéra"], ["10e", "Gare du Nord / Est"], ["11e", "Bastille"], ["12e", "Gare de Lyon"],
  ["13e", "Italie"], ["14e", "Montparnasse"], ["15e", "Vaugirard"], ["16e", "Trocadéro"],
  ["17e", "Batignolles"], ["18e", "Montmartre"], ["19e", "Buttes-Chaumont"], ["20e", "Belleville"],
];

const FORMULES = [
  { name: "Normal", delai: "3 h", ttc: "28 €", ht: "23,33 €", badge: "Le plus économique", desc: "Pour vos plis, contrats et réapprovisionnements sans urgence critique." },
  { name: "Urgent", delai: "1 h 30", ttc: "42 €", ht: "35,00 €", badge: "Le plus demandé", highlight: true, desc: "Pour les pièces juridiques, dossiers d'appels d'offres ou prélèvements." },
  { name: "Super", delai: "1 h", ttc: "56 €", ht: "46,67 €", badge: "Urgence absolue", desc: "Course immédiate sans escale : départ direct dès confirmation." },
];

const SECTEURS = [
  { icon: Landmark, sector: "Finance & Administration", zones: "8e, 1er, 4e", desc: "Plis confidentiels pour banques, assurances, cabinets juridiques. Documents sensibles (contrats, testaments, brevets) remis en main propre." },
  { icon: Shirt, sector: "Fashion & Luxe", zones: "8e, 1er, 6e", desc: "Livraison de collections pour boutiques des Champs-Élysées. Échantillons et pièces de collection." },
  { icon: FlaskConical, sector: "Santé & Médical", zones: "5e, 11e, 14e", desc: "Colis fermé préparé par l'expéditeur : [transport médical et prélèvements](/services/transport-medical) biologiques, matériel médical." },
  { icon: Package, sector: "E-Commerce Premium", zones: "15e, 8e", desc: "Commandes à remettre le jour même ou sur rendez-vous. Colis jusqu'à 18 kg, transportés par un seul coursier." },
  { icon: FileText, sector: "Secteur Public", zones: "4e, 1er", desc: "Courriers administratifs, dossiers de candidature à déposer avant une échéance, documents officiels." },
  { icon: CalendarDays, sector: "Événementiel", zones: "Tous les arrondissements", desc: "Livraison de documents événementiels (invitations, programmes). Acheminement de matériel urgent pour salons & congrès." },
];

const AVANTAGES = [
  { icon: Zap, title: "Deux-roues, pas de camionnette", desc: "Nos coursiers circulent en moto et en scooter : ils passent là où une camionnette reste coincée, en plein centre comme dans les petites rues." },
  { icon: Clock, title: "Enlèvement < 45 min", desc: "Le coursier le plus proche part dès la confirmation de la course, 7j/7 de 8h à 23h." },
  { icon: Shield, title: "Accès compliqués", desc: "Digicode, accueil, bâtiment sur cour : nos coursiers ont l'habitude des adresses parisiennes, du Marais au quartier Latin." },
  { icon: MapPin, title: "Tous les sites judiciaires", desc: "Palais de Justice, Tribunal de Commerce, Conseil d'État, Cour de Cassation : tous couverts aux mêmes conditions." },
];

const ETAPES = [
  { title: "Demande immédiate", desc: "Vous commandez en ligne ou par téléphone, pour n’importe quel arrondissement. Une [course le dimanche](/services/coursier-dimanche-paris) se commande de la même façon." },
  { title: "Enlèvement", desc: "Un coursier se faufile dans le trafic parisien pour récupérer votre pli en moins de 45 minutes." },
  { title: "Preuve de remise", desc: "Vous suivez la course en ligne. Une fois le pli remis en main propre, vous recevez l'heure exacte et le nom du destinataire." },
];

const STATS = [
  { value: "< 45 min", label: "Enlèvement" },
  { value: "1 course", label: "Un envoi, sans regroupement" },
  { value: "7j/7", label: "De 8h à 23h" },
  { value: "20/20", label: "Arrondissements couverts" },
];

const WRAP = "mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)]";
const EYEBROW = "mb-4 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase";
// text-left : sort du centrage automatique des H2 (globals.css), donc la taille se règle ici.
const H2 = "text-left text-balance text-[clamp(28px,3.6vw,46px)] font-bold leading-[1.1] tracking-[-0.03em]";
const LINK = "font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark";
const LINK_DARK = "font-medium text-white underline decoration-accent underline-offset-4 hover:text-accent";

export default function ZoneParis() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema} />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-ink text-white">
        <HeroBackdrop src={HERO_IMAGES["paris"].src} />
        <div className="relative mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-20 pt-16">
          <nav aria-label="Fil d'Ariane" className="mb-8 font-mono text-[11px] tracking-[0.16em] text-white/40 uppercase">
            <Link href="/" className="hover:text-white">Accueil</Link>
            <span className="px-2 text-white/25">›</span>
            <Link href="/zones" className="hover:text-white">Zones</Link>
            <span className="px-2 text-white/25">›</span>
            <span className="text-white/70">Paris (75)</span>
          </nav>
          <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
            <span className="h-px w-6 bg-accent" />
            Zone couverte · Paris 75
          </div>
          <h1 className="mb-6 max-w-[20ch] text-balance text-[clamp(36px,5vw,64px)] font-bold leading-[1.05] tracking-[-0.035em]">
            Coursier Paris : une course dédiée dans les 20 arrondissements
          </h1>
          <p className="max-w-[58ch] text-pretty text-[17px] leading-[1.6] text-white/66">
            One Connexion couvre les 20 arrondissements avec sa flotte de
            deux-roues. Un coursier prend votre pli, votre document ou votre colis
            et le porte directement à destination. Enlèvement en moins de 45
            minutes, suivi de chaque course en ligne, preuve de remise horodatée.
          </p>
          <QuickOrderBar className="mt-10 max-w-[1000px]" />
        </div>
        {/* Stats */}
        <div className="relative border-t border-white/10 bg-ink">
          <div className="mx-auto grid max-w-[1240px] grid-cols-4 divide-x divide-white/10 px-[clamp(20px,4vw,28px)]">
            {STATS.map((s) => (
              <div key={s.label} className="flex min-w-0 flex-col items-center justify-center px-1 py-5 text-center md:py-8">
                <span className="text-[clamp(17px,4.6vw,30px)] font-bold leading-none text-white">{s.value}</span>
                <span className="mt-1.5 text-[9.5px] font-medium leading-[1.25] text-white/70 sm:text-[13px]">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 1. Prix et délais ── */}
      <section className="bg-paper-card">
        <div className={`${WRAP} py-[64px] md:py-[88px]`}>
          <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-14">
            <div>
              <p className={EYEBROW}>Tarifs clairs & transparents</p>
              <h2 className={H2}>Prix et délais d’un coursier à Paris, par formule</h2>
            </div>
            <p className="text-[16px] leading-[1.65] text-muted">
              Prix fixes de porte à porte dans les 20 arrondissements de Paris. Enlèvement sous 45 minutes, course
              100 % dédiée sans regroupement et remise en main propre contre signature. Le prix exact s’affiche
              avant la commande.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {FORMULES.map((f) => (
              <div
                key={f.name}
                className={`flex flex-col rounded-[4px] p-7 ${f.highlight ? "bg-ink text-white" : "border border-line bg-paper text-ink"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[20px] font-bold tracking-[-0.01em]">{f.name}</h3>
                  <span className={`rounded-[2px] px-2.5 py-1 text-[12px] font-semibold ${f.highlight ? "bg-accent text-white" : "bg-line/60 text-muted"}`}>
                    {f.badge}
                  </span>
                </div>
                <p className="mt-8 flex items-baseline gap-2">
                  <span className="text-[64px] font-bold leading-none tracking-[-0.05em]">{f.ttc}</span>
                  <span className={`text-[14px] ${f.highlight ? "text-white/65" : "text-muted"}`}>TTC, soit {f.ht} HT</span>
                </p>
                <p className={`mt-6 flex items-center gap-2.5 border-t pt-5 text-[16px] font-semibold ${f.highlight ? "border-white/15" : "border-line"}`}>
                  <Clock size={18} className="shrink-0 text-accent" aria-hidden="true" />
                  Délai de livraison : {f.delai}
                </p>
                <p className={`mb-8 mt-3 text-[15px] leading-[1.6] ${f.highlight ? "text-white/70" : "text-muted"}`}>{f.desc}</p>
                <Link
                  href="/#commander"
                  className={`mt-auto rounded-[2px] py-3.5 text-center text-[15px] font-bold transition-colors ${
                    f.highlight
                      ? "bg-accent text-white hover:bg-accent-dark hover:text-white"
                      : "bg-ink text-white hover:bg-accent hover:text-white"
                  }`}
                >
                  Commander cette course
                </Link>
              </div>
            ))}
          </div>

          <p className="mt-8 text-[15px] text-muted">
            Besoin de livrer en banlieue ou d&apos;estimer un trajet précis ? Consultez la grille complète du{" "}
            <Link href="/tarifs" className={LINK}>tarif coursier Paris</Link> ou entrez vos deux adresses en haut de
            page.
          </p>
        </div>
      </section>

      {/* ── 2. Arrondissements et banlieue ── */}
      <section className={`${WRAP} py-[64px] md:py-[88px]`}>
        <p className={EYEBROW}>Couverture complète</p>
        <h2 className={`max-w-[24ch] ${H2}`}>Coursier Paris : les 20 arrondissements et la banlieue</h2>
        <ul className="mt-10 grid grid-cols-2 gap-x-5 sm:grid-cols-3 lg:grid-cols-5">
          {ARRONDISSEMENTS.map(([num, name]) => (
            <li key={num}>
              <Link
                href={`/zones/paris-${num}`}
                className="group flex h-full items-baseline gap-3 border-t border-line py-4 text-ink transition-colors hover:border-accent hover:text-accent-dark"
              >
                <span className="min-w-[2.1em] text-[24px] font-bold leading-none tracking-[-0.03em]">{num}</span>
                <span className="text-[14px] leading-[1.35] text-muted group-hover:text-accent-dark">{name}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-14 grid gap-10 border-t border-line pt-14 lg:grid-cols-[380px_1fr] lg:gap-16">
          <div className="lg:order-last">
            <h3 className="mb-5 text-[clamp(22px,2.4vw,30px)] font-bold leading-[1.15] tracking-[-0.02em] text-ink">
              Paris et la petite couronne : une seule flotte
            </h3>
            <div className="grid max-w-[68ch] gap-4 text-[16px] leading-[1.7] text-muted">
              <p>
                Nos coursiers ne s&apos;arrêtent pas au périphérique. La même flotte de deux-roues dessert les 20
                arrondissements et les trois départements voisins (92, 93, 94), avec le même dispatcheur, la même
                prise en charge en moins de 45 minutes et la même preuve de remise horodatée.
              </p>
              <p>
                Pour un envoi entre Paris et la petite couronne, vous n&apos;avez donc qu&apos;une seule course à
                commander et un seul interlocuteur à joindre. Que le colis parte de la rue de Rivoli pour
                Boulogne-Billancourt ou de Montreuil pour le 8e, le trajet reste direct, sans regroupement ni relais.
              </p>
              <p>
                Le détail des communes et des tarifs figure sur notre page{" "}
                <Link href="/zones/petite-couronne" className={LINK}>coursier banlieue Paris</Link>.
              </p>
            </div>
            <h3 className="mb-3 mt-8 text-[16px] font-bold text-ink">Zones proches</h3>
            <div className="flex flex-wrap gap-2.5">
              {[
                ["/zones/petite-couronne", "Petite couronne : 92, 93, 94"],
                ["/zones/la-defense", "La Défense"],
                ["/zones/grande-couronne", "Grande couronne : 77, 78, 91, 95"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="inline-flex items-center gap-2 rounded-[2px] border border-line bg-paper-card px-4 py-2.5 text-[14px] font-semibold text-ink transition-colors hover:border-ink">
                  {label}
                  <ArrowRight size={15} className="text-accent" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
          <ZonesDiagram />
        </div>
      </section>

      {/* ── 3. Coursier moto : ce que nous transportons ── */}
      <section className="bg-ink text-white">
        <div className="grid lg:grid-cols-2">
          <div className="flex flex-col justify-center px-[clamp(20px,4vw,28px)] py-[64px] md:py-[88px] lg:ml-auto lg:w-full lg:max-w-[620px] lg:pr-16">
            <p className="mb-4 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Secteurs & industries</p>
            <h2 className={H2}>Coursier moto à Paris : ce que nous transportons</h2>
            <div className="mt-6 grid gap-4 text-[16px] leading-[1.7] text-white/75">
              <p>
                Nos courses express à Paris se font à moto ou en scooter : un pli, un document ou un colis jusqu&apos;à
                18 kg part seul, avec son coursier. Voyez le détail du service{" "}
                <Link href="/services/coursier-moto-paris" className={LINK_DARK}>coursier moto à Paris</Link>, du{" "}
                <Link href="/services/coursier-express-paris" className={LINK_DARK}>coursier express Paris</Link> et du{" "}
                <Link href="/services/coursier-urgent-paris" className={LINK_DARK}>coursier urgent Paris</Link>.
              </p>
              <p>
                Pour les documents sensibles, voyez notre{" "}
                <Link href="/services/plis-confidentiels" className={LINK_DARK}>transport de plis confidentiels</Link>.
              </p>
            </div>
          </div>
          <div className="relative min-h-[300px] sm:min-h-[420px]">
            <Image
              src="/images/about-coursier-opt.jpg"
              alt="Coursier à moto remettant un colis dans une rue de Paris"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
        <div className={`${WRAP} py-[56px] md:py-[72px]`}>
          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {SECTEURS.map(({ icon: Icon, sector, zones, desc }) => (
              <div key={sector} className="border-t border-white/20 pt-6">
                <Icon size={24} strokeWidth={1.7} className="mb-5 text-accent" aria-hidden="true" />
                <h3 className="text-[19px] font-bold tracking-[-0.01em]">{sector}</h3>
                <p className="mb-3 mt-1 text-[14px] font-medium text-white/55">{zones}</p>
                <p className="text-[15px] leading-[1.65] text-white/75"><InlineLinks text={desc} className={LINK_DARK} /></p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-paper-card">
        <div className={`${WRAP} py-[56px] md:py-[72px]`}>
          <p className="mb-9 text-[clamp(22px,2.4vw,30px)] font-bold leading-[1.15] tracking-[-0.02em]">Conçu pour la densité parisienne</p>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {AVANTAGES.map(({ icon: Icon, title, desc }) => (
              <div key={title}>
                <Icon size={22} strokeWidth={1.8} className="mb-4 text-accent" aria-hidden="true" />
                <p className="mb-2 text-[16px] font-bold">{title}</p>
                <p className="text-[15px] leading-[1.6] text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. Déroulé d'une course ── */}
      <section className={`${WRAP} py-[64px] md:py-[88px]`}>
        <p className={EYEBROW}>Processus simple</p>
        <h2 className={H2}>Organiser une course à Paris</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {ETAPES.map((step, i) => (
            <li key={step.title} className="border-t-2 border-accent pt-6">
              <span className="text-[44px] font-bold leading-none tracking-[-0.04em] text-accent" aria-hidden="true">{i + 1}</span>
              <h3 className="mb-2 mt-5 text-[20px] font-bold tracking-[-0.01em] text-ink">{step.title}</h3>
              <p className="text-[15.5px] leading-[1.65] text-muted"><InlineLinks text={step.desc} /></p>
            </li>
          ))}
        </ol>

        <div className="mt-14 grid overflow-hidden rounded-[4px] border border-line md:grid-cols-2">
          <div className="bg-paper-card p-7 md:p-9">
            <h3 className="mb-5 text-[18px] font-bold text-ink">Ce qui complique une course à Paris</h3>
            <ul className="grid gap-4 text-[15px] leading-[1.6] text-muted">
              <li><strong className="block text-ink">Circulation</strong> Bouchons, travaux et voies fermées changent d&apos;un jour à l&apos;autre</li>
              <li><strong className="block text-ink">Adresses difficiles</strong> Immeubles sans numéro visible, entrée sur cour, digicode</li>
              <li><strong className="block text-ink">Accès contrôlés</strong> Tribunaux, ministères, sièges sociaux avec accueil ou contrôle d&apos;identité</li>
            </ul>
          </div>
          <div className="bg-ink p-7 text-white md:p-9">
            <h3 className="mb-5 text-[18px] font-bold">Comment on fait</h3>
            <ul className="grid gap-4 text-[15px] leading-[1.6] text-white/75">
              <li><strong className="block text-white">Deux-roues</strong> Moto et scooter, plus rapides qu&apos;une voiture en plein centre</li>
              <li><strong className="block text-white">Consignes notées</strong> Digicode, étage, nom à demander : vous les indiquez à la commande</li>
              <li><strong className="block text-white">Suivi en ligne</strong> Vous voyez où en est la course, et l&apos;heure de remise est enregistrée</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── 5. FAQ ── */}
      <section className="border-t border-line bg-paper-card">
        <div className={`${WRAP} grid gap-10 py-[64px] md:py-[88px] lg:grid-cols-[380px_1fr] lg:gap-16`}>
          <div>
            <p className={EYEBROW}>Foire Aux Questions</p>
            <h2 className={H2}>Questions fréquentes sur le coursier à Paris</h2>
          </div>
          <FaqAccordion items={FAQ_PARIS} />
        </div>
      </section>

      {/* ── 6. Commander ── */}
      <section className="bg-accent text-white">
        <div className={`${WRAP} flex flex-col gap-8 py-16 md:flex-row md:items-center md:justify-between md:py-20`}>
          <div>
            <h2 className={H2}>Commander un coursier à Paris</h2>
            <p className="mt-3 text-left! text-[17px]">Enlèvement en moins de 45 minutes, 7j/7 de 8h à 23h.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/#commander" className="rounded-[2px] bg-ink px-8 py-4 text-center text-[16px] font-bold text-white transition-colors hover:bg-white hover:text-ink">
              Commander ma course
            </Link>
            <a href={`tel:${PHONE_TEL}`} className="flex items-center justify-center gap-2.5 whitespace-nowrap rounded-[2px] border border-white px-8 py-4 text-[16px] font-bold text-white transition-colors hover:bg-white hover:text-ink">
              <Phone size={17} aria-hidden="true" />
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </section>
      <TrustBlock />
    </>
  );
}
