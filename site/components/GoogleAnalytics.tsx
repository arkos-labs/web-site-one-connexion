"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-LQ1D0YWQ4X";

/**
 * Envoie un événement GA4. Sans consentement, gtag n'est pas chargé : l'appel ne fait rien.
 * Événements : « appel_clic » (lien tel:), « demande_devis » (formulaire /contact envoyé), « purchase » (page de succès),
 * plus ceux de lib/track-event (order_*, begin_checkout, generate_lead).
 */
export function trackEvent(name: string, params: Record<string, string> = {}) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", name, params);
}

export default function GoogleAnalytics() {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    const check = () => {
      try {
        setConsented(localStorage.getItem("oc_cookie_consent") === "all");
      } catch {
        setConsented(false);
      }
    };
    check();
    window.addEventListener("oc_consent_update", check);
    return () => window.removeEventListener("oc_consent_update", check);
  }, []);

  // Événement GA4 « appel_clic » : clic sur un lien tel:, après consentement uniquement.
  useEffect(() => {
    if (!consented) return;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href^='tel:']");
      if (link) trackEvent("appel_clic", { link_url: link.getAttribute("href") ?? "" });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [consented]);

  if (!GA_ID || !consented) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', {
            page_path: window.location.pathname,
            anonymize_ip: true
          });
        `}
      </Script>
    </>
  );
}
