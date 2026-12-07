"use client";

import React, { useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";

/**
 * Règlement par virement direct depuis la banque du client : pas de frais de paiement.
 * Coordonnées lues côté serveur (/api/bank-details, variables BANK_*). Sans IBAN, rien n'est affiché.
 */
type Bank = { holder: string; iban: string; bic: string };

function CopyRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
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
    <div className={`flex items-center justify-between gap-3 rounded-[4px] border px-3 py-2.5 ${highlight ? "border-accent bg-accent/5" : "border-line"}`}>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</div>
        <div className={`truncate font-mono text-[13px] font-bold ${highlight ? "text-accent-dark" : "text-ink"}`}>{value}</div>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copier ${label}`}
        className="flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] bg-ink px-2.5 text-[12px] font-bold text-white hover:bg-ink/80"
      >
        {copied ? <Check size={13} /> : <Copy size={13} />}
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
    <section className="rounded-[4px] border border-line bg-white p-4 text-ink">
      <h2 className="text-sm font-extrabold">Règlement par virement</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        Faites un virement depuis votre banque, sans frais. Indiquez la référence de la course pour qu&apos;on la retrouve.
      </p>
      <div className="mt-3 flex flex-col gap-2">
        <CopyRow label="Référence à indiquer" value={reference} highlight />
        <CopyRow label="Bénéficiaire" value={bank.holder} />
        <CopyRow label="IBAN" value={bank.iban} />
        {bank.bic && <CopyRow label="BIC" value={bank.bic} />}
        <CopyRow label="Montant" value={montant} />
      </div>
      {dueDate && (
        <p className="mt-3 text-[11px] text-muted">
          À régler avant le {new Date(`${dueDate}T00:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.
        </p>
      )}
    </section>
  );
}
