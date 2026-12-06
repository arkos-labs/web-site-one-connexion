"use client";

import { useState, useEffect } from "react";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem("oc_cookie_consent");
      if (!consent) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const save = (value: "all" | "essential") => {
    try { localStorage.setItem("oc_cookie_consent", value); } catch {}
    window.dispatchEvent(new Event("oc_consent_update"));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    // Téléphone : bandeau fin collé au-dessus de la barre « Appeler / Commander ». Ordinateur : carte en bas à gauche.
    <div className="fixed inset-x-0 bottom-[76px] z-[9999] md:bottom-6 md:left-6 md:right-auto md:w-[300px]" role="region" aria-label="Choix des cookies">
      <div className="relative flex items-center gap-2 border-t border-line bg-white px-3 py-2 shadow-[0_-2px_10px_rgba(0,0,0,0.12)] md:block md:rounded-xl md:border-t-0 md:p-3.5 md:shadow-xl md:ring-1 md:ring-black/5">
        <button
          onClick={() => save("essential")}
          aria-label="Fermer et refuser les cookies non essentiels"
          className="absolute right-2.5 top-2 hidden text-[16px] leading-none text-muted transition hover:text-ink md:block"
        >
          ×
        </button>
        <h2 className="hidden pr-6 text-[14px] font-semibold text-ink md:block">Gestion des cookies 🍪</h2>
        <p className="min-w-0 flex-1 text-[11px] leading-tight text-muted md:mt-1.5 md:flex-none md:text-[12px] md:leading-snug">
          <span className="md:hidden">Cookies de mesure d&apos;audience. </span>
          <span className="hidden md:inline">Nous utilisons des cookies de mesure d&apos;audience pour analyser la fréquentation du site. Vous pouvez accepter ou refuser ces cookies. </span>
          <a href="/politique-de-confidentialite" className="font-semibold text-ink underline underline-offset-2">
            En savoir plus
          </a>
        </p>
        <div className="flex shrink-0 justify-end gap-1.5 md:mt-3">
          <button
            onClick={() => save("essential")}
            className="rounded-full border border-line px-2.5 py-1.5 text-[12px] font-semibold text-ink transition hover:border-ink"
          >
            Refuser
          </button>
          <button
            onClick={() => save("all")}
            className="rounded-full bg-ink px-2.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-ink/90"
          >
            Accepter
          </button>
        </div>
      </div>
    </div>
  );
}
