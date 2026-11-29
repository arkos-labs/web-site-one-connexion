import type { Metadata } from "next";
import { LEGAL, EMAIL } from "@/lib/site-content";
import { AssuranceContenu } from "@/components/assurance/BlocAssurance";
import { ASSURANCE } from "@/lib/assurance";

export const metadata: Metadata = {
  title: "Conditions Générales de Vente",
  description:
    "Conditions générales de vente de ONE CONNEXION : commande, prix, paiement, délais, responsabilité et réclamations pour vos courses en Île-de-France.",
  alternates: { canonical: "/cgv" },
  robots: { index: true, follow: true },
};

export default function CGV() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-black text-ink sm:text-4xl">Conditions Générales de Vente</h1>
      <p className="mt-2 text-sm text-muted">Version 2.0 — en vigueur au 26/11/2026</p>

      <section className="mt-10 space-y-8 text-sm leading-relaxed text-label">
        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 1 - Objet</h2>
          <p>
            Les présentes Conditions Générales de Vente (CGV) régissent les relations contractuelles
            entre {LEGAL.denomination} ({LEGAL.forme}, SIRET {LEGAL.siret}), ci-après « le Prestataire »,
            et tout client professionnel ou particulier, ci-après « le Client », dans le cadre des
            prestations de transport et de livraison par coursier à Paris et en Île-de-France.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 2 - Prestations</h2>
          <p>
            Le Prestataire assure des services de coursier incluant : le transport de plis et colis,
            les tournées régulières, les navettes récurrentes, et les livraisons express. Les prestations
            sont réalisées en deux-roues motorisés sur la zone Paris et Île-de-France.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 3 - Tarifs</h2>
          <p>
            Les tarifs sont calculés selon la grille tarifaire en vigueur, basée sur la zone géographique
            de livraison, le type de prestation (course standard ou navette récurrente) et le délai choisi.
            Les prix sont indiqués en euros toutes taxes comprises (TTC), TVA de 20 % incluse.
            Le Prestataire se réserve le droit de modifier ses tarifs à tout moment, les prestations étant
            facturées au tarif en vigueur au moment de la commande.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 4 - Commandes</h2>
          <p>
            Toute commande passée via la plateforme en ligne ou par téléphone vaut acceptation des présentes CGV.
            Le Client s&apos;engage à fournir des informations exactes concernant les adresses d&apos;enlèvement
            et de livraison, ainsi que les coordonnées des personnes à contacter.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 5 - Paiement</h2>
          <p>
            Les factures sont payables à réception ou selon les conditions convenues avec le Client
            (paiement à 30 jours pour les comptes entreprise). Tout retard de paiement entraînera
            l&apos;application de pénalités de retard au taux légal en vigueur, ainsi qu&apos;une indemnité
            forfaitaire de 40 € pour frais de recouvrement (art. L.441-10 du Code de commerce).
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 6 - Responsabilité</h2>
          <p>
            Le Prestataire s&apos;engage à assurer le transport des marchandises avec le soin nécessaire.
            Sa responsabilité est limitée conformément aux dispositions du Code de commerce relatives au
            contrat de transport. En cas de perte ou d&apos;avarie, la réclamation doit être formulée par
            écrit dans un délai de 3 jours suivant la livraison. L&apos;indemnisation est plafonnée à la
            valeur déclarée des marchandises, dans la limite de {ASSURANCE.plafondParSinistre} par sinistre,
            franchise déduite, au titre de la police Helvetia n° {ASSURANCE.police} décrite à l&apos;article 9.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 7 - Objets interdits et réglementés</h2>
          <p>
            Le Prestataire ne transporte pas : les espèces, les armes et munitions, les stupéfiants, les denrées
            périssables et les matières dangereuses relevant de la réglementation ADR. Le Prestataire peut refuser
            la prise en charge d&apos;un envoi qui en contient, sans indemnité pour le Client. Le Client garantit
            l&apos;exactitude de la nature de l&apos;envoi déclarée à la commande : en cas de déclaration inexacte, il
            reste responsable des conséquences, notamment des dommages causés au coursier, au véhicule ou aux tiers.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 8 - Poids et dimensions</h2>
          <p>
            Une course transporte au plus 18 kg, dans un top-case d&apos;environ 60 × 40 cm. Au-delà de ce poids
            ou de ce gabarit, la prise en charge n&apos;est possible qu&apos;après accord préalable du Prestataire :
            le Client appelle avant de commander pour vérifier la faisabilité. Un envoi qui dépasse ces limites
            sans accord préalable peut être refusé à l&apos;enlèvement.
          </p>
        </div>

        <div>
          <h2 id="assurance" className="mb-2 text-lg font-bold text-ink">Article 9 - Assurance et valeur déclarée</h2>
          <AssuranceContenu />
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 10 - Force majeure</h2>
          <p>
            Constitue un cas de force majeure tout événement échappant au contrôle du Prestataire, qui ne pouvait
            être raisonnablement prévu lors de la commande et dont les effets ne peuvent être évités par des mesures
            appropriées, au sens de l&apos;article 1218 du Code civil, par exemple, lorsqu&apos;ils en réunissent les
            conditions : intempéries exceptionnelles, fermeture de voies décidée par les autorités, émeutes ou
            grèves générales. Il suspend les
            obligations du Prestataire pendant sa durée. Les courses qui n&apos;ont pas pu être exécutées sont
            remboursées au Client.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 11 - Révision des CGV</h2>
          <p>
            La version en vigueur et sa date figurent en tête de la présente page. Le Prestataire peut modifier
            les CGV ; le Client en est informé par leur publication sur le site, et les clients titulaires
            d&apos;un compte par courriel. Les nouvelles CGV s&apos;appliquent aux seules commandes passées après
            leur date d&apos;entrée en vigueur.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 12 - Annulation</h2>
          <p>
            Toute annulation d&apos;une course déjà prise en charge pourra donner lieu à la facturation
            de la prestation. L&apos;annulation avant la prise en charge est gratuite.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 13 - Données personnelles</h2>
          <p>
            Les données collectées sont traitées conformément au RGPD. Pour toute demande relative à vos
            données, contactez-nous à <a href={`mailto:${EMAIL}`} className="text-accent hover:underline">{EMAIL}</a>.
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-ink">Article 14 - Droit applicable</h2>
          <p>
            Les présentes CGV sont soumises au droit français. En cas de litige, les parties s&apos;efforceront
            de trouver une solution amiable. À défaut, le litige sera porté devant les tribunaux compétents
            du ressort du siège social du Prestataire.
          </p>
        </div>
      </section>
    </main>
  );
}
