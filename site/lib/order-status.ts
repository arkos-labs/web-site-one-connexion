// Statuts d'une course côté admin. L'app chauffeur écrit « driver_accepted », « in_progress »
// et « delivered » ; l'admin a longtemps écrit « picked_up » et « livree » : les deux se valent.

type OrderTimes = {
  driver_accepted_at?: string | null;
  picked_up_at?: string | null;
  delivered_at?: string | null;
};

const EQUIVALENT: Record<string, string> = {
  pending: "en_attente",
  confirmee: "assigned",
  in_progress: "picked_up",
  en_cours: "picked_up",
  delivered: "livree",
};

export const normalizeStatus = (status: string) => EQUIVALENT[status] ?? status;

const TIME_FIELD: Record<string, keyof OrderTimes> = {
  driver_accepted: "driver_accepted_at",
  picked_up: "picked_up_at",
  livree: "delivered_at",
};

// Changement de statut à la main : l'heure n'est posée que si elle manque, pour ne jamais
// écraser l'heure réelle enregistrée par le chauffeur.
export function statusPatch(status: string, times: OrderTimes) {
  const field = TIME_FIELD[normalizeStatus(status)];
  return field && !times[field] ? { status, [field]: new Date().toISOString() } : { status };
}

// Heure corrigée à la main : on garde le jour déjà enregistré, seule l'heure change.
export function withTime(iso: string, time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date(iso);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}
