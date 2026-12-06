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
    // Fenêtre centrée sur fond sombre, sur tous les écrans : le visiteur doit accepter ou refuser pour continuer.
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-title"
    >
      <div className="w-full max-w-[480px] rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <h2 id="cookie-title" className="text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
          Gestion des cookies 🍪
        </h2>
        <p className="mt-3 text-[15px] leading-[1.6] text-muted sm:text-[16px]">
          Nous utilisons des cookies de mesure d&apos;audience pour analyser la fréquentation du site. Vous pouvez accepter ou refuser ces cookies.{" "}
          <a href="/politique-de-confidentialite" className="font-semibold text-ink underline underline-offset-2">
            En savoir plus
          </a>
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={() => save("essential")}
            className="rounded-full border border-line px-6 py-3.5 text-[15px] font-semibold text-ink transition hover:border-ink sm:py-3"
          >
            Tout refuser
          </button>
          <button
            onClick={() => save("all")}
            className="rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-white transition hover:bg-ink/90 sm:py-3"
          >
            Tout accepter
          </button>
        </div>
      </div>
    </div>
  );
}
