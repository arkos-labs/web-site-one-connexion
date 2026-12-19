import type { Metadata } from "next";
import { LEGAL, EMAIL, PHONE_DISPLAY } from "@/lib/site-content";
import { ASSURANCE } from "@/lib/assurance";

export const metadata: Metadata = {
  title: "Conditions Générales de Vente 2.2",
  description:
    "Conditions générales de vente ONE CONNEXION, version 2.2 : commande sans compte, délais, tarifs, responsabilité, assurance et réclamations.",
  alternates: { canonical: "/cgv" },
  robots: { index: true, follow: true },
};

const VERSION = "2.2";
const EN_VIGUEUR = "19/12/2026";

interface Article {
  id: string;
  title: string;
  paragraphs: string[];
}

const ARTICLES: Article[] = [
  {
    id: "objet",
    title: "Article 1 - Objet et champ d'application",
    paragraphs: [
      `Les présentes Conditions Générales de Vente (CGV) régissent les relations contractuelles entre ${LEGAL.denomination}, ${LEGAL.forme} au capital de ${LEGAL.capital}, immatriculée au RCS de Créteil sous le numéro 101 517 100, SIRET ${LEGAL.siret}, dont le siège social est situé ${LEGAL.adresse}, TVA intracommunautaire ${LEGAL.tva}, ci-après « le Prestataire », et toute personne, professionnelle ou particulière, qui commande une course, ci-après « le Client ».`,
      "Elles s'appliquent aux prestations de transport et de livraison par coursier réalisées à Paris et en Île-de-France, y compris le transport de plis, de colis, de matériel médical, de prélèvements et d'échantillons. Elles prévalent sur les conditions d'achat du Client ; toute condition contraire n'est opposable au Prestataire que si elle a été acceptée par écrit.",
    ],
  },
  {
    id: "definitions",
    title: "Article 2 - Définitions",
    paragraphs: [
      "Course : transport d'un envoi d'une adresse d'enlèvement à une adresse de remise, pour un Client, à une date et dans une formule données.",
      "Course dédiée : course affectée à un seul envoi, sans regroupement avec un autre client et sans rupture de charge.",
      "Envoi : pli, colis, matériel, dispositif, prélèvement ou échantillon confié au Prestataire.",
      "Formule : niveau de délai choisi à la commande, Normal (3 h), Urgent (1 h 30) ou Super (1 h), décompté à partir de la prise en charge.",
      "Prise en charge : moment où le coursier reçoit l'envoi des mains de l'expéditeur ou de son représentant, horodaté.",
      "Remise : moment où le destinataire ou son représentant reçoit l'envoi, horodaté et nominatif.",
      "Zone : Paris (75), petite couronne (92, 93, 94), grande couronne (77, 78, 91, 95).",
      "Compte entreprise : compte ouvert à un Client professionnel, avec conditions tarifaires propres et facturation périodique.",
    ],
  },
  {
    id: "prestations",
    title: "Article 3 - Prestations",
    paragraphs: [
      "Le Prestataire assure le transport de plis, colis, matériel médical, dispositifs, prélèvements et échantillons, ainsi que des tournées régulières et des navettes récurrentes, en deux-roues motorisés, à Paris et en Île-de-France.",
      "Chaque course est dédiée, sauf accord écrit pour une tournée groupée. Les prestations s'exécutent 7 jours sur 7, de 8h à 23h.",
      "Le Prestataire n'est ni un établissement de santé, ni un laboratoire d'analyses : il achemine un envoi préparé et fermé, dans les conditions fixées aux articles 9 et 12. Les envois soumis à une réglementation spécifique sont acceptés après vérification de faisabilité à la commande.",
    ],
  },
  {
    id: "tarifs",
    title: "Article 4 - Tarifs",
    paragraphs: [
      "Les tarifs suivent la grille en vigueur, fondée sur la zone la plus éloignée du trajet, la formule choisie et le type de prestation. Ils sont exprimés en euros toutes taxes comprises, TVA de 20 % incluse.",
      "À titre indicatif, une course à Paris coûte 28 € TTC en Normal (3 h), 42 € TTC en Urgent (1 h 30) et 56 € TTC en Super (1 h). En petite couronne, les tarifs partent de 39 €, 58,50 € et 78 € TTC, 8 km de route compris, puis 2 €, 3 € ou 4 € TTC par kilomètre selon la formule.",
      "Le prix applicable est celui affiché avant la validation de la commande. Le Prestataire peut modifier sa grille à tout moment ; les courses déjà commandées restent facturées au tarif accepté.",
      "Les prestations annexes sont facturées sans supplément pendant les quinze premières minutes d'attente ou de présentation. Au-delà, le temps d'attente est facturé selon la grille en vigueur.",
    ],
  },
  {
    id: "commande",
    title: "Article 5 - Commande et acceptation des CGV",
    paragraphs: [
      "La commande se passe en ligne ou par téléphone. Elle vaut acceptation des présentes CGV.",
      "La commande en ligne ne suppose pas la création d'un compte. Un courriel valide et un numéro de téléphone joignable suffisent. La création d'un compte est facultative : elle donne accès à l'historique des courses, aux factures et, pour un professionnel, aux conditions du compte entreprise.",
      "Avant validation, le Client accepte les CGV par une case dédiée. La date, l'heure et la version acceptée sont enregistrées et peuvent être produites en cas de contestation.",
      "Le Client fournit des informations exactes : adresses, étages et accès, noms et téléphones des personnes à joindre à l'enlèvement comme à la remise, nature, poids et gabarit de l'envoi, formule et éventuelle heure limite. Une commande incomplète peut être suspendue le temps d'obtenir l'information manquante ; ce délai n'est pas imputé au Prestataire.",
      "Le Prestataire confirme la faisabilité avant d'engager la course. Une course dont la faisabilité n'a pas été confirmée n'est pas due.",
    ],
  },
  {
    id: "delais",
    title: "Article 6 - Délais, horaires et exécution",
    paragraphs: [
      "Les courses s'exécutent 7 jours sur 7, de 8h à 23h. Une commande passée en dehors de ces horaires est traitée à l'ouverture suivante.",
      "La prise en charge intervient en moins de 45 minutes à compter de la confirmation, sous réserve de disponibilité au moment de la commande. La remise suit la formule choisie, décomptée à partir de la prise en charge : Normal sous 3 h, Urgent sous 1 h 30, Super sous 1 h.",
      "Ces délais sont des engagements de moyens, sur une zone et une plage horaire données. Ils ne couvrent ni les événements visés à l'article 10, ni les attentes imputables au Client ou au destinataire : absence, accès fermé, personne injoignable, envoi non prêt, informations d'accès erronées.",
      "Lorsque l'heure limite déclarée à la commande ne peut pas être tenue, le Prestataire en informe le Client avant d'engager la course.",
    ],
  },
  {
    id: "paiement",
    title: "Article 7 - Paiement",
    paragraphs: [
      "Le paiement en ligne se fait par carte bancaire, auprès du prestataire de paiement du Prestataire. Aucun compte n'est nécessaire pour payer une course.",
      "Les factures sont payables à réception, ou à 30 jours pour les comptes entreprise. Tout retard de paiement entraîne l'application de pénalités au taux légal en vigueur, ainsi qu'une indemnité forfaitaire de 40 € pour frais de recouvrement (art. L.441-10 du Code de commerce).",
      "Le paiement sur facture suppose un compte entreprise ouvert et à jour. Lorsqu'une facture reste impayée, les nouvelles courses du compte sont bloquées jusqu'à régularisation.",
    ],
  },
  {
    id: "annulation",
    title: "Article 8 - Annulation et modification",
    paragraphs: [
      `Pour annuler une course, le Client contacte le Prestataire par téléphone au ${PHONE_DISPLAY} ou par écrit à ${EMAIL}, avec le numéro de course. Une course ne s'annule pas en ligne. L'annulation prend effet lorsque le Prestataire la confirme.`,
      "Tant que le coursier n'est pas parti vers l'adresse d'enlèvement, l'annulation est gratuite et la course déjà payée est remboursée.",
      "Dès que le coursier est parti vers l'adresse d'enlèvement, la course est due en totalité et n'est pas remboursée, même si l'envoi n'a pas encore été pris en charge.",
      "La modification d'adresse ou de formule après prise en charge peut modifier le prix. Le nouveau prix est communiqué au Client avant exécution.",
    ],
  },
  {
    id: "emballage",
    title: "Article 9 - Emballage, conditionnement et contenu",
    paragraphs: [
      "L'expéditeur prépare l'envoi et garantit son conditionnement : fermeture, calage, étiquetage, sens de transport et, pour un échantillon biologique, le triple emballage exigé par la réglementation applicable (UN3373 pour la catégorie B).",
      "Le Prestataire fournit le contenant isotherme convenu à la commande. Il transporte l'envoi fermé, tel qu'il lui est remis, sans l'ouvrir et sans en vérifier le contenu.",
      "Il peut refuser un envoi dont l'emballage est ouvert, instable, non étiqueté, ou dont le contenu relève de l'article 11. Le refus est notifié à l'expéditeur au moment de l'enlèvement. Un enlèvement refusé sur place est facturé comme une course.",
      "Toute déclaration inexacte sur la nature, le poids ou le contenu engage la responsabilité du Client, y compris pour les dommages causés au coursier, au véhicule ou aux tiers.",
    ],
  },
  {
    id: "poids",
    title: "Article 10 - Poids et dimensions",
    paragraphs: [
      "Une course transporte au plus 18 kg, dans un top-case d'environ 60 × 40 cm.",
      "Au-delà de ce poids ou de ce gabarit, la prise en charge suppose un accord préalable : le Client appelle avant de commander. Un envoi hors limites sans accord préalable peut être refusé à l'enlèvement.",
    ],
  },
  {
    id: "objets-interdits",
    title: "Article 11 - Objets interdits et réglementés",
    paragraphs: [
      "Le Prestataire ne transporte pas : les espèces, les armes et munitions, les stupéfiants, les denrées périssables et les matières dangereuses relevant de la réglementation ADR.",
      "Un envoi qui en contient peut être refusé sans indemnité. Le Client garantit l'exactitude de la nature déclarée à la commande et reste responsable des conséquences d'une déclaration inexacte.",
    ],
  },
  {
    id: "confidentialite",
    title: "Article 12 - Confidentialité et secret des envois",
    paragraphs: [
      "Le Prestataire ne prend pas connaissance du contenu des envois. Le coursier ne les ouvre pas, ne les lit pas et ne les photographie pas.",
      "Le secret couvre l'identité des parties, les adresses, les horaires et la nature des envois. Il s'applique à l'ensemble des salariés et des sous-traitants du Prestataire, et ne fait pas obstacle aux obligations légales : réquisition des autorités, contrôle douanier, application de l'article 11.",
    ],
  },
  {
    id: "tracabilite",
    title: "Article 13 - Traçabilité, preuve de remise et réclamations",
    paragraphs: [
      "Chaque course porte un numéro communiqué à la commande. L'heure de prise en charge et l'heure de remise sont enregistrées.",
      "La remise se fait en main propre, à la personne ou au service désigné, de façon horodatée et nominative. Le nom du réceptionnaire et l'heure de remise constituent la preuve de remise. L'avancement de la course est consultable en ligne.",
      `Une réclamation relative à un envoi perdu ou avarié s'écrit dans les trois jours suivant la remise, à ${EMAIL}, avec le numéro de course et, s'il y a lieu, des photographies. Ce délai correspond au protêt motivé prévu à l'article L.133-3 du Code de commerce. Une contestation de facture se formule dans les trois jours suivant sa réception, à la même adresse.`,
    ],
  },
  {
    id: "responsabilite",
    title: "Article 14 - Responsabilité",
    paragraphs: [
      "Le Prestataire répond de l'envoi qui lui est confié dans les conditions du contrat de transport. Sa responsabilité est engagée pour les pertes et avaries constatées entre la prise en charge et la remise, dans les limites et franchises de l'article 15.",
      "Elle n'est pas engagée en cas de défaut de conditionnement imputable à l'expéditeur, de contenu non déclaré, d'objet interdit, d'information manquante à la commande, ni pour les dommages immatériels et le manque à gagner.",
    ],
  },
  {
    id: "assurance",
    title: "Article 15 - Assurance et valeur déclarée",
    paragraphs: [
      `Les envois transportés par ${LEGAL.denomination} sont couverts par un contrat d'assurance transport souscrit auprès de ${ASSURANCE.assureur}, police n° ${ASSURANCE.police}. Cette police couvre l'activité de transporteur public de marchandises (voiturier), y compris en véhicules deux-roues, sur la zone Union européenne, Suisse, Norvège, Royaume-Uni.`,
      `L'indemnisation d'un sinistre est plafonnée à ${ASSURANCE.plafondParSinistre} par sinistre, franchise déduite. Ce plafond s'applique une seule fois : il ne se cumule pas entre la responsabilité contractuelle du transporteur et la police. La franchise reste à la charge du Client pour chaque sinistre : ${ASSURANCE.franchise}.`,
      "Une assurance de la marchandise à sa valeur réelle peut être souscrite sur demande, avant la prise en charge, avec une cotisation calculée au cas par cas. Le Client qui déclare une valeur supérieure au plafond demande cette garantie avant la course.",
      "La police couvre les marchandises générales, y compris les médicaments transportés à température ambiante. Sont exclus la téléphonie portable et ses accessoires, le tabac, l'acier, les métaux et la ferraille, ainsi que les vélos et triporteurs, motorisés ou non.",
      "Les prélèvements sanguins, échantillons biologiques et colis UN3373 ne sont acceptés qu'après confirmation écrite de leur couverture par l'assureur, pour la course concernée. Sans cette confirmation, le Prestataire ne prend pas l'envoi en charge.",
    ],
  },
  {
    id: "force-majeure",
    title: "Article 16 - Force majeure",
    paragraphs: [
      "Constitue un cas de force majeure tout événement échappant au contrôle du Prestataire, qui ne pouvait raisonnablement être prévu lors de la commande et dont les effets ne peuvent être évités par des mesures appropriées, au sens de l'article 1218 du Code civil : intempéries exceptionnelles, fermeture de voies décidée par les autorités, émeutes, grèves générales, lorsqu'ils en réunissent les conditions.",
      "La force majeure suspend les obligations du Prestataire pendant sa durée. Les courses qui n'ont pas pu être exécutées sont remboursées au Client.",
    ],
  },
  {
    id: "compte-entreprise",
    title: "Article 17 - Comptes entreprise : suspension et résiliation",
    paragraphs: [
      "Le compte entreprise est ouvert sur demande, après vérification des informations de facturation. Il donne accès à des conditions tarifaires propres, à des créneaux réguliers et à une facturation périodique.",
      "En cas d'impayé, le compte peut être suspendu quinze jours après une mise en demeure restée sans effet. Les courses en cours d'exécution sont menées à leur terme.",
      "Chaque partie peut mettre fin au compte entreprise par écrit, avec un préavis de trente jours. La résiliation ne dispense pas du paiement des courses exécutées.",
      "Les créneaux réguliers font l'objet d'un planning écrit, révisable avec un préavis de quinze jours.",
    ],
  },
  {
    id: "donnees",
    title: "Article 18 - Données personnelles",
    paragraphs: [
      "Les données collectées (identités, coordonnées, adresses, données de course et de facturation) sont traitées conformément au RGPD, pour l'exécution de la commande, la facturation et la traçabilité.",
      "Aucune donnée de santé n'est demandée : la nature précise d'un prélèvement n'a pas à être communiquée, seules la température de conservation et l'heure limite sont utiles à la course.",
      "Les données de facturation sont conservées dix ans, conformément aux obligations comptables. Les autres données sont conservées trois ans après la dernière course. Elles sont transmises aux seules personnes qui exécutent la course, ainsi qu'à l'assureur en cas de sinistre.",
      `Le Client dispose d'un droit d'accès, de rectification, d'effacement, de limitation et d'opposition, qu'il exerce à ${EMAIL}. Le détail figure dans la politique de confidentialité.`,
    ],
  },
  {
    id: "retractation",
    title: "Article 19 - Droit de rétractation",
    paragraphs: [
      "Le droit de rétractation de quatorze jours ne s'applique pas aux services de transport de biens qui doivent être fournis à une date ou à une période déterminée (art. L.221-28, 12° du Code de la consommation). Une course commandée pour une exécution immédiate, ou pour un créneau choisi à la commande, entre dans ce cas. Son annulation suit l'article 8.",
      "Lorsqu'une prestation n'entre pas dans cette exception, le Client consommateur dispose d'un délai de quatorze jours pour exercer son droit de rétractation, sauf si la prestation a été pleinement exécutée avant la fin de ce délai, avec son accord préalable exprès.",
    ],
  },
  {
    id: "revision",
    title: "Article 20 - Révision des CGV",
    paragraphs: [
      "La version en vigueur et sa date figurent en tête de la présente page. Le Prestataire peut modifier les CGV ; le Client en est informé par leur publication sur le site et, pour les titulaires d'un compte, par courriel.",
      "Les nouvelles CGV s'appliquent aux seules commandes passées après leur date d'entrée en vigueur. La version applicable à une course est celle acceptée lors de sa validation, conservée pendant dix ans.",
    ],
  },
  {
    id: "droit-applicable",
    title: "Article 21 - Droit applicable et litiges",
    paragraphs: [
      "Les présentes CGV sont soumises au droit français. Les parties recherchent d'abord une solution amiable.",
      "À défaut, le litige est porté devant les tribunaux compétents du ressort du siège social du Prestataire, sous réserve des règles qui permettent au consommateur de saisir la juridiction de son domicile ou du lieu du dommage.",
    ],
  },
];

export default function CGV() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-black text-ink sm:text-4xl">Conditions Générales de Vente</h1>
      <p className="mt-2 text-sm text-muted">
        Version {VERSION} — en vigueur au {EN_VIGUEUR}
      </p>

      <nav aria-label="Sommaire" className="mt-8 rounded-lg border border-line p-4 text-sm">
        <p className="mb-2 font-bold text-ink">Sommaire</p>
        <ol className="grid gap-1 sm:grid-cols-2">
          {ARTICLES.map((a) => (
            <li key={a.id}>
              <a href={`#${a.id}`} className="text-accent hover:underline">
                {a.title.replace(/ - .*$/, "")}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <section className="mt-10 space-y-8 text-sm leading-relaxed text-label">
        {ARTICLES.map((a) => (
          <div key={a.id}>
            <h2 id={a.id} className="mb-2 scroll-mt-24 text-lg font-bold text-ink">
              {a.title}
            </h2>
            {a.paragraphs.map((p, i) => (
              <p key={i} className={i > 0 ? "mt-2" : undefined}>
                {p}
              </p>
            ))}
          </div>
        ))}
      </section>
    </main>
  );
}
