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
    // Fenêtre centrée sur tous les écrans, sobre et aérée : le visiteur doit accepter ou refuser pour continuer.
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-title"
    >
      <div className="w-full max-w-[560px] rounded-[28px] bg-white px-7 pb-8 pt-10 text-center shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:px-14 sm:pb-12 sm:pt-14">
        <p className="mb-5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-accent-dark">Cookies</p>
        <h2 id="cookie-title" className="text-balance text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-ink sm:text-[44px]">
          Votre choix, <br className="hidden sm:block" />
          en un clic.
        </h2>
        <p className="mx-auto mt-5 max-w-[40ch] text-pretty text-[17px] leading-[1.5] tracking-[-0.01em] text-muted sm:mt-6 sm:text-[19px]">
          Nous utilisons des cookies de mesure d&apos;audience pour améliorer le site. Vous gardez la main.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:mt-11">
          <button
            onClick={() => save("all")}
            className="h-14 w-full rounded-full bg-ink text-[17px] font-semibold tracking-[-0.01em] text-white transition hover:bg-ink/85 active:scale-[0.99]"
          >
            Tout accepter
          </button>
          <button
            onClick={() => save("essential")}
            className="h-14 w-full rounded-full border border-line bg-white text-[17px] font-semibold tracking-[-0.01em] text-ink transition hover:border-ink active:scale-[0.99]"
          >
            Tout refuser
          </button>
        </div>
        <a
          href="/politique-de-confidentialite"
          className="mt-6 inline-block text-[14px] font-medium text-muted underline underline-offset-4 transition hover:text-ink"
        >
          En savoir plus
        </a>
      </div>
    </div>
  );
}
