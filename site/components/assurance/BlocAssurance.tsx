/**
 * components/assurance/BlocAssurance.tsx
 * Bloc « Assurance des envois » : texte du plan de confiance, adapté à la
 * police réelle (pas de valeur déclarée par envoi : l'ad valorem se souscrit
 * sur demande). Valeurs lues dans lib/assurance.ts. Placé sur /references,
 * /methode et /flotte (H2 id="assurance") ; /cgv reprend le même contenu
 * via AssuranceContenu, sous son propre titre d'article.
 */
import { ASSURANCE } from "@/lib/assurance";
import { EMAIL } from "@/lib/site-content";

const A = ASSURANCE;

// Les copies littérales de l'attestation finissent par un point : on le retire dans la phrase.
const sansPoint = (s: string) => s.replace(/\.$/, "");

const LIGNES: [string, string][] = [
  ["Assureur", A.assureur],
  ["Numéro de police", A.police],
  ["Activité garantie", A.activiteGarantie],
  ["Zone couverte", A.zoneGarantie],
  ["Plafond par sinistre", A.plafondParSinistre],
  ["Franchise par sinistre", A.franchise],
  ["Responsabilité civile envers les tiers", A.rcTiers],
];

export function AssuranceContenu() {
  return (
    <div className="space-y-4">
      <p>
        Les envois transportés par One Connexion sont couverts par un contrat d&apos;assurance transport
        souscrit auprès de {A.assureur}, police n° {A.police}. Cette police couvre l&apos;activité
        de {sansPoint(A.activiteGarantie)}, sur la zone {sansPoint(A.zoneGarantie)}.
      </p>

      <table className="my-8 w-full border-collapse overflow-hidden border border-line bg-paper-card text-left text-[15px]">
        <thead>
          <tr className="border-b border-line bg-ink text-white">
            <th scope="col" className="px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-white">Élément</th>
            <th scope="col" className="px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-white">Valeur</th>
          </tr>
        </thead>
        <tbody>
          {LIGNES.map(([k, v]) => (
            <tr key={k} className="border-b border-line align-top odd:bg-paper-card even:bg-paper">
              <th scope="row" className="w-[38%] border-r border-line px-5 py-3 font-semibold text-ink">{k}</th>
              <td className="px-5 py-3 text-ink">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p>
        Une assurance de la marchandise à sa valeur réelle (« ad valorem ») peut être souscrite sur demande,
        avant la prise en charge, avec une cotisation calculée au cas par cas.
      </p>

      <p>
        Une franchise reste à la charge du client pour chaque sinistre. Elle est déduite de l&apos;indemnisation.
      </p>

      <p>
        En cas de perte ou d&apos;avarie, la réclamation s&apos;écrit dans les 3 jours suivant la livraison,
        à <a href={`mailto:${EMAIL}`} className="text-ink underline decoration-accent underline-offset-4">{EMAIL}</a>,
        avec le numéro de course. L&apos;indemnisation est plafonnée à {A.plafondParSinistre} par sinistre,
        au titre de la responsabilité civile contractuelle du transporteur.
      </p>

      <p>
        La police couvre les marchandises générales, y compris les médicaments transportés à température
        ambiante ; les autres marchandises ne sont couvertes que sur demande préalable, avant la course. Sont
        exclus la téléphonie portable et ses accessoires, le tabac, l&apos;acier, les métaux et la ferraille, ainsi
        que les vélos et triporteurs, motorisés ou non.
      </p>
    </div>
  );
}

export default function BlocAssurance() {
  return (
    <div className="mx-auto max-w-[100ch] text-center text-[17px] leading-[1.7] text-muted">
      <h2 id="assurance" className="mb-6 scroll-mt-24 text-[clamp(24px,2.5vw,32px)] font-bold leading-[1.2] tracking-[-0.02em] text-ink">
        Assurance des envois
      </h2>
      <AssuranceContenu />
    </div>
  );
}
