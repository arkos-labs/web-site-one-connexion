"use client";

import React, { useEffect, useState } from "react";
import { AdminPage } from "@/components/dashboard/ui";
import { formatEur } from "@/lib/price-display";
import { STATE_LABELS, type ReconRow } from "@/lib/reconciliation";

type Range = 30 | 90 | 365;
type Data = {
  days: number;
  truncated: boolean;
  totals: { count: number; site: number; stripe: number; anomalies: number };
  rows: ReconRow[];
};

const eur = (n: number | null) => (n == null ? "—" : `${formatEur(n)} €`);

export default function AdminRapprochementPage() {
  const [range, setRange] = useState<Range>(90);
  const [result, setResult] = useState<{ range: Range; data: Data | null; error: string | null } | null>(null);
  const [onlyAnomalies, setOnlyAnomalies] = useState(false);

  useEffect(() => {
    let live = true;
    fetch(`/api/admin/reconciliation?jours=${range}`, { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Erreur inconnue");
        if (live) setResult({ range, data: json, error: null });
      })
      .catch((err) => {
        if (live) setResult({ range, data: null, error: err instanceof Error ? err.message : "Erreur inconnue" });
      });
    return () => {
      live = false;
    };
  }, [range]);

  // Le résultat n'est affiché que s'il correspond à la période choisie ; sinon « chargement ».
  const current = result?.range === range ? result : null;
  const data = current?.data ?? null;
  const error = current?.error ?? null;
  const loading = current === null;

  const rows = (data?.rows ?? []).filter((r) => !onlyAnomalies || r.state !== "ok");

  return (
    <AdminPage
      eyebrow={<>Paiements · Contrôle</>}
      title={<>Rapprochement Stripe</>}
      actions={
        <div className="flex gap-2">
          {([30, 90, 365] as Range[]).map((d) => (
            <button
              key={d}
              onClick={() => setRange(d)}
              className={`rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                range === d ? "bg-accent text-white" : "border border-white/20 bg-white/[0.07] text-white hover:bg-white/15"
              }`}
            >
              {d === 365 ? "1 an" : `${d} jours`}
            </button>
          ))}
        </div>
      }
    >
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-[13px] font-semibold text-red-800">
          Impossible de charger le rapprochement : {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <Card label="Commandes payées" value={data ? String(data.totals.count) : "…"} />
        <Card label="Encaissé selon le site" value={data ? eur(data.totals.site) : "…"} />
        <Card label="Encaissé selon Stripe" value={data ? eur(data.totals.stripe) : "…"} />
        <Card label="À vérifier" value={data ? String(data.totals.anomalies) : "…"} alert={!!data && data.totals.anomalies > 0} />
      </div>

      {data?.truncated && (
        <p className="text-[12.5px] font-semibold text-amber-700">
          Seules les 300 commandes les plus récentes sont comparées : réduisez la période pour tout voir.
        </p>
      )}

      <div className="flex flex-col rounded-2xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
          <div>
            <h2 className="text-[15px] font-bold text-ink">Commandes payées · {range === 365 ? "1 an" : `${range} jours`}</h2>
            <p className="mt-0.5 text-[12.5px] font-medium text-muted">
              Montant enregistré sur le site comparé à celui que Stripe a réellement encaissé sur la facture.
            </p>
          </div>
          <label className="flex items-center gap-2 text-[13px] font-semibold text-ink">
            <input type="checkbox" checked={onlyAnomalies} onChange={(e) => setOnlyAnomalies(e.target.checked)} />
            Seulement les écarts
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-line text-left text-[11px] font-bold uppercase tracking-wide text-label">
                <th className="p-4">Course</th>
                <th className="p-4">Client</th>
                <th className="p-4 text-right">Site</th>
                <th className="p-4 text-right">Stripe</th>
                <th className="p-4 text-right">Écart</th>
                <th className="p-4">État</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={`border-b border-line last:border-0 ${r.state === "ok" ? "" : "bg-red-50/60"}`}>
                  <td className="p-4">
                    <div className="font-mono font-semibold text-ink">{r.trackingCode}</div>
                    <div className="text-[11.5px] text-muted">{new Date(r.createdAt).toLocaleDateString("fr-FR")}</div>
                  </td>
                  <td className="p-4 text-ink">{r.clientName ?? "—"}</td>
                  <td className="p-4 text-right font-semibold tabular-nums text-ink">{eur(r.siteAmount)}</td>
                  <td className="p-4 text-right font-semibold tabular-nums text-ink">{eur(r.stripeAmount)}</td>
                  <td className={`p-4 text-right font-semibold tabular-nums ${r.gap ? "text-red-700" : "text-muted"}`}>{r.gap == null ? "—" : eur(r.gap)}</td>
                  <td className={`p-4 font-semibold ${r.state === "ok" ? "text-green-700" : "text-red-700"}`}>{STATE_LABELS[r.state]}</td>
                </tr>
              ))}
              {!loading && !error && rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-[13px] font-medium text-muted">
                    {onlyAnomalies ? "Aucun écart : tout correspond à Stripe." : "Aucune commande payée sur cette période."}
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-[13px] font-medium text-muted">Comparaison avec Stripe en cours…</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPage>
  );
}

function Card({ label, value, alert = false }: { label: string; value: string; alert?: boolean }) {
  return (
    <div className={`rounded-2xl border bg-white p-3.5 sm:p-5 ${alert ? "border-red-300" : "border-line"}`}>
      <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.03em] text-label sm:text-[11px]">{label}</div>
      <div className={`mt-2 font-mono text-[22px] font-bold leading-none tracking-[-0.02em] tabular-nums sm:text-[28px] ${alert ? "text-red-700" : "text-ink"}`}>{value}</div>
    </div>
  );
}
