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
      <div className="w-full max-w-[560px] rounded-[28px] bg-white max-h-[calc(100dvh-40px)] overflow-y-auto px-7 pb-8 pt-10 text-center shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:px-14 sm:pb-12 sm:pt-14">
        <h2 id="cookie-title" className="text-balance text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] text-ink sm:text-[38px]">
          Ce site utilise des cookies
        </h2>
        <div className="mx-auto mt-5 max-w-[46ch] space-y-3 text-pretty text-[15px] leading-[1.55] tracking-[-0.005em] text-muted sm:mt-6 sm:text-[16px]">
          <p>
            Nous utilisons des cookies strictement nécessaires au fonctionnement du site, ainsi que des cookies de mesure d&apos;audience
            (Google Analytics, Microsoft Clarity) qui nous permettent de connaître la fréquentation du site et d&apos;améliorer son contenu.
          </p>
          <p>
            Les cookies de mesure d&apos;audience ne sont déposés qu&apos;avec votre accord. Vous pouvez les accepter ou les refuser, sans
            conséquence sur l&apos;accès au site. Votre choix est conservé et vous pouvez le modifier à tout moment.
          </p>
        </div>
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
          En savoir plus : politique de confidentialité
        </a>
      </div>
    </div>
  );
}
