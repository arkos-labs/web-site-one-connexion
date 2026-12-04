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
    // Téléphone : carte pleine largeur au-dessus de la barre « Appeler / Commander ». Ordinateur : coin bas-gauche.
    <div className="fixed bottom-[84px] left-3 right-3 z-[9999] md:bottom-6 md:left-6 md:right-auto md:w-[400px]" role="region" aria-label="Choix des cookies">
      <div className="relative overflow-hidden rounded-2xl border-2 border-accent bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.28)]">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-accent" />
        <button
          onClick={() => save("essential")}
          aria-label="Fermer et refuser les cookies non essentiels"
          className="absolute right-3 top-3.5 text-[20px] leading-none text-muted transition hover:text-ink"
        >
          ×
        </button>
        <h2 className="pr-8 text-[17px] font-bold text-ink">Vos cookies, votre choix 🍪</h2>
        <p className="mt-2 text-[13.5px] leading-snug text-ink/80">
          Nous utilisons des cookies de mesure d&apos;audience pour améliorer le site. Vous pouvez les accepter ou les refuser, en un clic.{" "}
          <a href="/politique-de-confidentialite" className="font-semibold text-ink underline underline-offset-2">
            En savoir plus
          </a>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            onClick={() => save("essential")}
            className="rounded-full border-2 border-ink px-4 py-3 text-[14px] font-bold text-ink transition hover:bg-ink hover:text-white"
          >
            Tout refuser
          </button>
          <button
            onClick={() => save("all")}
            className="rounded-full border-2 border-accent bg-accent px-4 py-3 text-[14px] font-bold text-white transition hover:border-accent-dark hover:bg-accent-dark"
          >
            Tout accepter
          </button>
        </div>
      </div>
    </div>
  );
}
