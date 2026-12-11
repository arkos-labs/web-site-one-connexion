"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { injectContentsquareScript } from "@contentsquare/tag-sdk";

/**
 * Tag Contentsquare, chargé côté navigateur uniquement et seulement après consentement aux cookies,
 * comme Google Analytics et Clarity. Jamais dans l'espace admin.
 */
export default function Contentsquare() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  useEffect(() => {
    if (isAdmin) return;
    let injected = false;
    const check = () => {
      if (injected) return;
      try {
        if (localStorage.getItem("oc_cookie_consent") !== "all") return;
      } catch {
        return;
      }
      injected = true;
      injectContentsquareScript({ clientId: "dd7b3cd13824e" });
    };
    check();
    window.addEventListener("oc_consent_update", check);
    return () => window.removeEventListener("oc_consent_update", check);
  }, [isAdmin]);

  return null;
}
