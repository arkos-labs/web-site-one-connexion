"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Signature du destinataire. Le bucket `delivery-signatures` est privé :
 * `orders.delivery_signature_url` contient un chemin de stockage, pas une URL.
 * On demande une URL signée courte (la RLS limite la lecture au client, au chauffeur et à l'admin).
 */
export default function SignatureLink({
  path,
  className,
  imgClassName,
  label,
}: {
  path: string;
  className?: string;
  imgClassName?: string;
  label: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    supabase.storage
      .from("delivery-signatures")
      .createSignedUrl(path, 60 * 60)
      .then(({ data, error }) => {
        if (!active) return;
        if (error || !data?.signedUrl) setFailed(true);
        else setUrl(data.signedUrl);
      });
    return () => {
      active = false;
    };
  }, [path]);

  if (failed) return <p className="text-[11px] text-red-600">Signature indisponible</p>;
  if (!url) return null;

  return (
    <a href={url} target="_blank" rel="noreferrer" className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={label} className={imgClassName} />
    </a>
  );
}
