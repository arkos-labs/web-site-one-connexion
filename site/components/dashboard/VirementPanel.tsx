"use client";

import React, { useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";

/**
 * Règlement par virement direct depuis la banque du client : pas de frais de paiement.
 * Coordonnées lues côté serveur (/api/bank-details, variables BANK_*). Sans IBAN, rien n'est affiché.
 */
type Bank = { holder: string; iban: string; bic: string };

function CopyRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* presse-papiers indisponible : rien à faire */
    }
  };
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0">
        <div className="text-[11px] font-medium text-muted">{label}</div>
        <div className={`mt-0.5 break-all font-mono text-[13px] ${strong ? "font-bold text-ink" : "text-ink"}`}>{value}</div>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copier ${label}`}
        className="flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] border border-line bg-white px-2.5 text-[12px] font-semibold text-ink hover:border-ink"
      >
        {copied ? <Check size={13} className="text-green-700" /> : <Copy size={13} />}
        {copied ? "Copié" : "Copier"}
      </button>
    </div>
  );
}

export default function VirementPanel({ reference, amountTTC, dueDate }: { reference: string; amountTTC: number; dueDate?: string | null }) {
  const [bank, setBank] = useState<Bank | null>(null);
  useEffect(() => {
    fetch("/api/bank-details")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && d.iban && setBank({ holder: d.holder, iban: d.iban, bic: d.bic }))
      .catch(() => {});
  }, []);
  if (!bank) return null;
  const montant = amountTTC.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  return (
    <section className="flex flex-col gap-5 text-ink">
      <div>
        <p className="text-[13px] leading-relaxed text-muted">
          Faites un virement depuis votre banque, sans frais. Indiquez la référence ci-dessous pour que nous retrouvions votre règlement.
        </p>
      </div>

      <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <div className="text-[11px] font-medium text-muted">Montant à régler</div>
          <div className="mt-0.5 text-2xl font-extrabold tabular-nums">{montant}</div>
        </div>
        {dueDate && (
          <div className="text-right">
            <div className="text-[11px] font-medium text-muted">Échéance</div>
            <div className="mt-0.5 text-[13px] font-semibold">
              {new Date(`${dueDate}T00:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
            </div>
          </div>
        )}
      </div>

      <div className="divide-y divide-line overflow-hidden rounded-[4px] border border-line bg-white">
        <CopyRow label="Référence à indiquer" value={reference} strong />
        <CopyRow label="Bénéficiaire" value={bank.holder} />
        <CopyRow label="IBAN" value={bank.iban} />
        {bank.bic && <CopyRow label="BIC" value={bank.bic} />}
      </div>

      <p className="text-[12px] leading-relaxed text-muted">
        Le virement doit provenir du compte de votre société, au nom de votre société.
      </p>
    </section>
  );
}
