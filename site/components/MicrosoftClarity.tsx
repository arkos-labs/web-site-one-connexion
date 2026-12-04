"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const CLARITY_ID = "znz9qyyy0r";

/**
 * Microsoft Clarity (enregistrements et cartes de chaleur).
 * Chargé uniquement après consentement aux cookies, comme Google Analytics,
 * et jamais dans l'espace admin.
 */
export default function MicrosoftClarity() {
  const [consented, setConsented] = useState(false);
  const pathname = usePathname();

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

  if (!consented || pathname?.startsWith("/admin")) return null;

  return (
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "${CLARITY_ID}");`}
    </Script>
  );
}
