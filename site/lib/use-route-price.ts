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

export function useRoutePrice(
  pickup: string,
  dropoff: string,
  service: ServiceLevel | "",
  returnTrip = false,
  stops: string[] = []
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
    // Le formulaire demande plusieurs prix à la fois : si le service de distance en refuse un, on réessaie
    // deux fois plutôt que d'afficher « — ».
    const load = (attempt: number) => {
      fetch("/api/pricing/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pickupAddress: pickup, deliveries, service: level, returnTrip }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!live) return;
          if (typeof d?.total === "number") return setPrice(d.total);
          if (attempt < 2) retry = setTimeout(() => load(attempt + 1), 800 * (attempt + 1));
          else setPrice(null);
        })
        .catch(() => {
          if (!live) return;
          if (attempt < 2) retry = setTimeout(() => load(attempt + 1), 800 * (attempt + 1));
          else setPrice(null);
        });
    };
    const timer = setTimeout(() => load(0), DEBOUNCE_MS);
    return () => {
      live = false;
      clearTimeout(timer);
      clearTimeout(retry);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [served, pickup, key, level, returnTrip]);

  return served ? price : null;
}
