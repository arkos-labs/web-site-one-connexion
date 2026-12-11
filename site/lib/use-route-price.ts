"use client";
/**
 * lib/use-route-price.ts
 * Prix TTC affiché dans les formulaires pour une course A → B. Il vient du serveur (/api/pricing/quote),
 * qui utilise le même calcul que le paiement (create-checkout) : le prix affiché est donc celui qui sera
 * débité. Pendant le calcul, la valeur est null.
 */
import { useEffect, useState } from "react";
import { isServedAddress, type ServiceLevel } from "@/lib/pricing";

const DEBOUNCE_MS = 400;
/** Délais avant chaque nouvelle tentative si le prix n'a pas pu être calculé. */
const RETRY_DELAYS_MS = [1500, 4000, 9000];

export function useRoutePrice(
  pickup: string,
  dropoff: string,
  service: ServiceLevel | "",
  returnTrip = false,
  stops: string[] = [],
  when: string | null = null
): number | null {
  const [price, setPrice] = useState<number | null>(null);
  const level = (service || "standard") as ServiceLevel;
  const filledStops = stops.map((s) => s.trim()).filter(Boolean);
  const deliveries = [...filledStops, dropoff];
  const served = !!pickup && !!dropoff && deliveries.every(isServedAddress) && isServedAddress(pickup);
  const key = deliveries.join("|");

  useEffect(() => {
    if (!served) {
      setPrice(null);
      return;
    }
    let live = true;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const body = JSON.stringify({ pickupAddress: pickup, deliveries, service: level, returnTrip, when });
    // Le prix doit toujours finir par s'afficher : si le serveur est occupé (429), si un service de
    // distance est indisponible (503) ou en cas de coupure réseau, on réessaie jusqu'à 3 fois.
    const attempt = (n: number) => {
      fetch("/api/pricing/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body })
        .then(async (r) => {
          if (!live) return;
          if (r.ok) {
            const d = await r.json();
            if (live) setPrice(typeof d?.total === "number" ? d.total : null);
          } else if ((r.status === 429 || r.status >= 500) && n < RETRY_DELAYS_MS.length) {
            retry = setTimeout(() => attempt(n + 1), RETRY_DELAYS_MS[n]);
          } else {
            setPrice(null);
          }
        })
        .catch(() => {
          if (!live) return;
          if (n < RETRY_DELAYS_MS.length) retry = setTimeout(() => attempt(n + 1), RETRY_DELAYS_MS[n]);
          else setPrice(null);
        });
    };
    const timer = setTimeout(() => attempt(0), DEBOUNCE_MS);
    return () => {
      live = false;
      clearTimeout(timer);
      clearTimeout(retry);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [served, pickup, key, level, returnTrip, when]);

  return served ? price : null;
}
