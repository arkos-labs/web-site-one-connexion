"use client";

import { useState, useEffect } from "react";
import { trackEvent } from "@/lib/track-event";

// Cookies de mesure d'audience posés par Google Analytics, Microsoft Clarity et Contentsquare.
const ANALYTICS_COOKIE = /^(_ga|_gid|_gat|_gcl|_clck|_clsk|CLID|ANONCHK|MR|MUID|SM|SRM_B|_cs)/;

function clearAnalyticsCookies() {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = ["", host, `.${host}`];
  if (parts.length > 2) domains.push(`.${parts.slice(-2).join(".")}`);
  for (const pair of document.cookie.split(";")) {
    const name = pair.split("=")[0].trim();
    if (!ANALYTICS_COOKIE.test(name)) continue;
    for (const d of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}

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

  // Lien « Gérer mes cookies » du pied de page : réaffiche la fenêtre pour modifier son choix.
  useEffect(() => {
    const reopen = () => setVisible(true);
    window.addEventListener("oc_open_cookie_settings", reopen);
    return () => window.removeEventListener("oc_open_cookie_settings", reopen);
  }, []);

  const save = (value: "all" | "essential") => {
    let before: string | null = null;
    try {
      before = localStorage.getItem("oc_cookie_consent");
      localStorage.setItem("oc_cookie_consent", value);
    } catch {}
    window.dispatchEvent(new Event("oc_consent_update"));
    // Choix enregistré en agrégat (sans cookie, sans donnée personnelle) : affiché dans le tableau Telegram.
    trackEvent(value === "all" ? "cookies_accept" : "cookies_refuse");
    setVisible(false);
    // Consentement retiré : on supprime les cookies de mesure d'audience déjà déposés et on recharge la page
    // pour que les outils déjà chargés s'arrêtent.
    if (before === "all" && value === "essential") {
      clearAnalyticsCookies();
      window.location.reload();
    }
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
      <div className="w-full max-w-[560px] rounded-[28px] bg-white max-h-[calc(100dvh-40px)] overflow-y-auto px-6 pb-5 pt-6 text-center shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:px-12 sm:pb-6 sm:pt-8">
        <h2 id="cookie-title" className="text-balance text-[26px] font-semibold leading-[1.1] tracking-[-0.035em] text-ink sm:text-[32px]">
          Ce site utilise des cookies
        </h2>
        <p className="mx-auto mt-3 max-w-[46ch] text-pretty text-[14px] leading-[1.45] text-muted sm:mt-4 sm:text-[15px]">
          Les cookies servent à faire fonctionner le site et à comprendre comment il est utilisé. Vous choisissez ceux que vous autorisez.
        </p>
        <ul className="mx-auto mt-4 max-w-[46ch] space-y-2 text-left text-[13px] leading-[1.4] text-muted sm:text-[14px]">
          <li className="rounded-2xl bg-paper px-4 py-2.5">
            <strong className="block text-ink">Cookies nécessaires</strong>
            Connexion à votre compte, sécurité, mémorisation de votre choix sur les cookies. Ils sont indispensables : pas besoin de votre accord.
          </li>
          <li className="rounded-2xl bg-paper px-4 py-2.5">
            <strong className="block text-ink">Mesure d&apos;audience</strong>
            Pages les plus visitées, clics, durée de visite, parcours sur le site (Google Analytics, Microsoft Clarity, Contentsquare). Ils servent à améliorer le site et ne sont déposés qu&apos;avec votre accord.
          </li>
        </ul>
        <p className="mx-auto mt-3 max-w-[46ch] text-[12px] leading-[1.4] text-muted">
          Vous pouvez accepter sans conséquence sur l&apos;accès au site, et modifier votre choix à tout moment via « Gérer mes cookies » en bas de page.
        </p>
        {/* Boutons toujours visibles : collés en bas de la fenêtre, même si le texte défile sur petit écran. */}
        <div className="sticky -bottom-5 -mx-6 mt-4 bg-white px-6 pb-1 pt-2 sm:static sm:mx-0 sm:mt-6 sm:p-0">
          <div className="flex flex-col gap-3">
            <button
              onClick={() => save("all")}
              className="h-12 w-full rounded-full bg-ink text-[17px] font-semibold tracking-[-0.01em] text-white transition hover:bg-ink/85 active:scale-[0.99]"
            >
              Tout accepter
            </button>
          </div>
          <div className="mt-3 flex items-center justify-center gap-4">
            <button
              onClick={() => save("essential")}
              className="text-[13px] font-medium text-muted underline underline-offset-4 transition hover:text-ink"
            >
              Refuser
            </button>
            <a
              href="/politique-de-confidentialite"
              className="text-[13px] font-medium text-muted underline underline-offset-4 transition hover:text-ink"
            >
              En savoir plus
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
