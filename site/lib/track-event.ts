/**
 * lib/track-event.ts
 * Envoie une étape du parcours (cf. app/api/event). Ne bloque jamais l'interface : en cas d'échec, rien.
 * Même étape reprise dans GA4 si le visiteur a accepté les cookies (gtag n'est chargé qu'après consentement) :
 * l'étape « Stripe » devient l'événement standard begin_checkout, la commande enregistrée generate_lead.
 */
const GA4_NAMES: Record<string, string> = {
  order_checkout: "begin_checkout",
  order_submitted: "generate_lead",
};

export function trackEvent(event: string, data: { step?: number; detail?: string } = {}) {
  if (typeof window === "undefined") return;
  fetch("/api/event", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, path: window.location.pathname, ...data }),
  }).catch(() => {});

  // GA4 : jamais le texte des erreurs, seulement l'étape.
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  gtag?.("event", GA4_NAMES[event] ?? event, data.step ? { step: data.step } : {});
}
