/**
 * Horaires du service et délais des formules : une formule n'est vendue que si sa livraison peut être
 * tenue avant la fermeture (23h). Même règle côté formulaire (formules grisées) et côté serveur
 * (devis, paiement), pour que personne ne paie un délai impossible à respecter.
 *
 * Le délai d'une formule court à partir de la remise du colis au coursier. Course immédiate :
 * l'enlèvement prend jusqu'à 45 min avant que le délai ne commence. Course programmée : le coursier
 * est là à l'heure choisie.
 */
import { HOURS } from "./hours";

const TZ = "Europe/Paris";

export const OPEN_HOUR = 8;
export const CLOSE_HOUR = 23;
export const PICKUP_LEAD_MIN = 45;

/** Durée de chaque formule en minutes (la course programmée « navette » se paie au tarif Normal). */
export const FORMULA_MINUTES: Record<string, number> = { navette: 180, standard: 180, urgent: 90, flash: 60 };
export const FORMULA_NAME: Record<string, string> = {
  navette: "Normal (3 h)", standard: "Normal (3 h)", urgent: "Urgent (1 h 30)", flash: "Super (1 h)",
};

/** Minutes écoulées depuis minuit, heure de Paris. */
function parisMinutes(d: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  return Number(parts.find((p) => p.type === "hour")?.value) * 60 + Number(parts.find((p) => p.type === "minute")?.value);
}

const hh = (min: number) => `${Math.floor(min / 60)} h${String(min % 60).padStart(2, "0")}`;

/**
 * Message d'erreur si la formule ne peut pas être tenue avant la fermeture, sinon null.
 * `scheduled` : enlèvement programmé (ISO) ; sinon course immédiate, au moment `now`.
 * Une date programmée sans heure (minuit pile) n'est pas contrôlée ici.
 */
export function formulaHoursError(service: string, scheduled: Date | string | null, now: Date | string = new Date()): string | null {
  const minutes = FORMULA_MINUTES[service];
  if (minutes == null) return null;
  const start = scheduled ? new Date(scheduled) : new Date(now);
  if (Number.isNaN(start.getTime())) return null;
  const startMin = parisMinutes(start);
  if (scheduled && startMin === 0) return null;

  if (startMin < OPEN_HOUR * 60 || startMin >= CLOSE_HOUR * 60) {
    return `Le service est ouvert ${HOURS.label.replace("7j/7 ", "")}, 7j/7 : ${scheduled ? "choisissez une heure d'enlèvement dans ces horaires" : "programmez votre course pour demain à partir de 8 h"}.`;
  }
  const endMin = startMin + (scheduled ? 0 : PICKUP_LEAD_MIN) + minutes;
  if (endMin > CLOSE_HOUR * 60) {
    return `La formule ${FORMULA_NAME[service]} ne peut pas être tenue avant la fermeture de ${CLOSE_HOUR} h (livraison estimée vers ${hh(endMin)}). Choisissez une formule plus rapide ou programmez la course pour demain.`;
  }
  return null;
}
