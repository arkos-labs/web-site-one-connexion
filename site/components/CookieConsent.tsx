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
    // Téléphone : carte au-dessus de la barre « Appeler / Commander ». Ordinateur : coin bas-gauche.
    <div className="fixed bottom-[84px] left-3 right-3 z-[9999] md:bottom-6 md:left-6 md:right-auto md:w-[300px]" role="region" aria-label="Choix des cookies">
      <div className="relative rounded-xl bg-white p-3 pr-8 md:pr-3.5 md:p-3.5 shadow-xl ring-1 ring-black/5">
        <button
          onClick={() => save("essential")}
          aria-label="Fermer et refuser les cookies non essentiels"
          className="absolute right-2.5 top-2 text-[16px] leading-none text-muted transition hover:text-ink"
        >
          ×
        </button>
        <h2 className="hidden pr-6 text-[14px] font-semibold text-ink md:block">Gestion des cookies 🍪</h2>
        <p className="mt-1.5 text-[12px] leading-snug text-muted">
          <span className="md:hidden">Cookies de mesure d&apos;audience. </span>
          <span className="hidden md:inline">Nous utilisons des cookies de mesure d&apos;audience pour analyser la fréquentation du site. Vous pouvez accepter ou refuser ces cookies. </span>
          <a href="/politique-de-confidentialite" className="font-semibold text-ink underline underline-offset-2">
            En savoir plus
          </a>
        </p>
        <div className="mt-2 flex justify-end gap-1.5 md:mt-3">
          <button
            onClick={() => save("essential")}
            className="rounded-full border border-line px-2.5 py-1.5 text-[12px] font-semibold text-ink transition hover:border-ink"
          >
            Tout refuser
          </button>
          <button
            onClick={() => save("all")}
            className="rounded-full bg-ink px-2.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-ink/90"
          >
            Tout accepter
          </button>
        </div>
      </div>
    </div>
  );
}
