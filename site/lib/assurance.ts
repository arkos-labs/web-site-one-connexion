/**
 * lib/assurance.ts
 * Source unique des informations d'assurance affichées sur le site
 * (bloc « Assurance des envois », article 9 des CGV, /references et /mentions-legales).
 *
 * Chaque valeur est recopiée des conditions particulières de la police
 * Helvetia n° 31.209.565 (document 0001068440.pdf). Ne jamais estimer une
 * valeur ni reprendre un plafond d'une autre source : en cas de changement
 * de contrat, recopier la nouvelle attestation.
 *
 * Pas de « valeur déclarée par envoi » : la police n'en prévoit pas
 * (p.5–6, l'ad valorem n'existe que sur déclaration préalable aux
 * assureurs, cotisation au cas par cas).
 */
export const ASSURANCE = Object.freeze({
  /** p.1, encadré « ASSUREUR » */
  assureur: "HELVETIA Compagnie Suisse d'Assurance",
  /** p.1 */
  police: "31.209.565",
  /** p.2, « Activité(s) garantie(s) », 1er tiret, copie littérale */
  activiteGarantie: "Transporteur public de marchandises (Voiturier), y compris en véhicules deux roues.",
  /** p.2, « Zone géographique de garantie », copie littérale */
  zoneGarantie: "Union Européenne, Suisse, Norvège, Royaume-Uni.",
  /** p.4, « Capitaux garantis et franchises » : RC contractuelle, dommages matériels et immatériels consécutifs */
  plafondParSinistre: "33 000 €",
  /** p.4 : « Autres cas » 150 € ; vol des marchandises en transit, incendie et dégât des eaux en transit : 1 000 € */
  franchise: "150 € dans le cas général ; 1 000 € en cas de vol, d'incendie ou de dégât des eaux en transit",
  /** p.5, « Responsabilité civile à l'égard des tiers et des préposés », tous dommages confondus.
   *  Couvre les dommages causés aux tiers, pas les marchandises transportées. */
  rcTiers: "9 000 000 € par sinistre et/ou par année d'assurance",
  /** p.7, « Fait en double exemplaire à Paris le 25 septembre 2026 » */
  dateAttestation: "25/09/2026",
});
