"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AdminPage } from "@/components/dashboard/ui";
import { Calendar, Download } from "lucide-react";
import { orderAmountTTC } from "@/lib/price-display";
import { isRevenueOrder } from "@/lib/revenue";

type Period = "jour" | "semaine" | "mois" | "annee";

type OrderRow = {
  price_estimate: number | null;
  amount_due?: number | string | null;
  delai: string | null;
  status: string;
  created_at: string;
  tracking_code: string | null;
  pickup_address: string;
  dropoff_address: string;
  user_id: string | null;
  client_type: string | null;
  payment_mode: string | null;
  billing_status: string | null;
  source: string | null;
};

type NavetteRow = {
  name: string;
  estimated_price: number | null;
  status: string;
  created_at: string;
  last_dispatch_date: string | null;
  pickup_address: string;
  dropoff_address: string;
  user_id: string | null;
};

type Billable = {
  key: string;
  type: "commande" | "navette";
  date: string;
  label: string;
  client: string;
  route: string;
  status: string;
  amount: number;
  /** Commande livrée et payée (null pour une navette). */
  paid: boolean | null;
  clientKind: "Pro" | "Particulier" | null;
};

/** Début de la période : aujourd'hui 0 h, lundi de la semaine, 1er du mois, 1er janvier. */
function periodStart(period: Period, ref = new Date()): Date {
  const d = new Date(ref);
  d.setHours(0, 0, 0, 0);
  if (period === "semaine") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  if (period === "mois") d.setDate(1);
  if (period === "annee") { d.setMonth(0); d.setDate(1); }
  return d;
}

/** Fin de la période (exclue) : demain 0 h, lundi suivant, 1er du mois suivant, 1er janvier suivant. */
function periodEnd(period: Period, ref = new Date()): Date {
  const d = periodStart(period, ref);
  if (period === "jour") d.setDate(d.getDate() + 1);
  if (period === "semaine") d.setDate(d.getDate() + 7);
  if (period === "mois") d.setMonth(d.getMonth() + 1);
  if (period === "annee") d.setFullYear(d.getFullYear() + 1);
  return d;
}

const inPeriod = (date: string, period: Period) => {
  const d = new Date(date);
  return d >= periodStart(period) && d < periodEnd(period);
};

const PERIOD_LABEL: Record<Period, string> = {
  jour: "Aujourd'hui",
  semaine: "Cette semaine",
  mois: "Ce mois",
  annee: "Cette année",
};

function toCsvValue(v: string | number | null) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// Tous les montants stockés sont TTC (TVA 20 % « dont »). HT = TTC / 1,20,
// arrondi à 2 décimales, comme sur la facture PDF (lib/generate-invoice-pdf.ts).
const TVA_RATE = 0.2;
const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;
const htOf = (ttc: number) => Math.round((ttc / (1 + TVA_RATE)) * 100) / 100;

const STATUS_FR: Record<string, string> = {
  en_attente: "À accepter", assigned: "Assignée", driver_accepted: "Acceptée", confirmee: "Confirmée",
  en_cours: "En cours", in_progress: "En cours", picked_up: "Enlevée", active: "Active",
};

const VALID_PERIODS: Period[] = ["jour", "semaine", "mois", "annee"];

export default function AdminChiffreAffairesPage() {
  return (
    <Suspense fallback={null}>
      <AdminChiffreAffairesPageInner />
    </Suspense>
  );
}

function AdminChiffreAffairesPageInner() {
  const supabase = createClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawPeriod = searchParams.get("periode");
  const period: Period = VALID_PERIODS.includes(rawPeriod as Period) ? (rawPeriod as Period) : "mois";
  const setPeriod = (next: Period) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "mois") params.delete("periode");
    else params.set("periode", next);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const [billables, setBillables] = useState<Billable[]>([]);
  const [navettesEstimate, setNavettesEstimate] = useState(0);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const load = useCallback(async () => {
    const [{ data: orderRows }, { data: navetteRows }, { data: profileRows }, { data: clientRows }] = await Promise.all([
      supabase
        .from("orders")
        .select("price_estimate, amount_due, delai, status, created_at, tracking_code, pickup_address, dropoff_address, user_id, client_type, payment_mode, billing_status, source")
        .neq("status", "annulee")
        .order("created_at", { ascending: false }),
      supabase
        .from("navettes")
        .select("name, estimated_price, status, created_at, last_dispatch_date, pickup_address, dropoff_address, user_id")
        .eq("status", "active"),
      supabase.from("profiles").select("id, full_name"),
      supabase.from("clients").select("id, company_name"),
    ]);

    const companyById = new Map((clientRows ?? []).map((c) => [c.id, c.company_name]));
    const profileById: Record<string, { full_name: string | null; company: string | null }> = Object.fromEntries(
      (profileRows ?? []).map((p) => [p.id, { full_name: p.full_name, company: companyById.get(p.id) || null }])
    );
    const clientOf = (userId: string | null) => {
      const p = userId ? profileById[userId] : null;
      return p?.company || p?.full_name || "Client particulier";
    };

    const orderBillables: Billable[] = ((orderRows ?? []) as OrderRow[]).filter(isRevenueOrder).map((o, i) => ({
      key: `order-${i}`,
      type: "commande",
      date: o.created_at,
      label: o.tracking_code ?? "-",
      client: clientOf(o.user_id),
      route: `${o.pickup_address} → ${o.dropoff_address}`,
      status: o.status,
      amount: orderAmountTTC(o) ?? 0,
      paid: o.billing_status === "paye",
      clientKind: o.client_type === "entreprise" ? "Pro" : "Particulier",
    }));

    // Une navette récurrente n'a qu'un seul enregistrement (pas d'historique
    // par occurrence facturée) : on la représente comme une seule ligne
    // facturable, datée de sa dernière confirmation de dispatch (ou de sa
    // création si elle n'a encore jamais été dispatchée).
    const navetteBillables: Billable[] = ((navetteRows ?? []) as NavetteRow[]).map((n, i) => ({
      key: `navette-${i}`,
      type: "navette",
      date: n.last_dispatch_date ?? n.created_at,
      label: n.name,
      client: clientOf(n.user_id),
      route: `${n.pickup_address} → ${n.dropoff_address}`,
      status: "active",
      amount: n.estimated_price ?? 0,
      paid: null,
      clientKind: "Pro",
    }));

    setBillables(
      [...orderBillables, ...navetteBillables].sort((a, b) => (a.date < b.date ? 1 : -1))
    );
    setNavettesEstimate(navetteBillables.reduce((sum, n) => sum + n.amount, 0));
    setLastRefresh(new Date());
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const revenueSince = useCallback(
    (start: Date, end?: Date) =>
      billables
        .filter((b) => {
          const d = new Date(b.date);
          return d >= start && (!end || d < end);
        })
        .reduce((sum, b) => sum + b.amount, 0),
    [billables]
  );

  const countSince = useCallback(
    (start: Date, end?: Date) =>
      billables.filter((b) => {
        const d = new Date(b.date);
        return d >= start && (!end || d < end);
      }).length,
    [billables]
  );

  const current = revenueSince(periodStart(period), periodEnd(period));
  const currentCount = countSince(periodStart(period), periodEnd(period));

  const ordersTotal = billables.filter((b) => b.type === "commande").reduce((sum, b) => sum + b.amount, 0);
  const totalWithNavettes = ordersTotal + navettesEstimate;
  const navettesShare = totalWithNavettes ? Math.round((navettesEstimate / totalWithNavettes) * 100) : 0;
  const ordersShare = 100 - navettesShare;

  // 6 derniers mois glissants : chaque ligne facturable (course ou navette)
  // est comptée sur le mois de sa date réelle.
  const monthlySeries = useMemo(() => {
    const months: { key: string; label: string; commandes: number; navettes: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const label = d.toLocaleDateString("fr-FR", { month: "short" });
      months.push({ key, label, commandes: 0, navettes: 0 });
    }
    billables.forEach((b) => {
      const d = new Date(b.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const m = months.find((mo) => mo.key === key);
      if (!m) return;
      if (b.type === "navette") m.navettes += b.amount;
      else m.commandes += b.amount;
    });
    return months;
  }, [billables]);

  const cumul6 = monthlySeries.reduce((sum, m) => sum + m.commandes + m.navettes, 0);
  const nowD = new Date();
  const currentMonthKey = `${nowD.getFullYear()}-${nowD.getMonth()}`;
  const maxMonthly = Math.max(1, ...monthlySeries.map((m) => m.commandes + m.navettes));

  // Liste du bas : toutes les courses de la période choisie dans la barre de filtre.
  const periodRows = useMemo(() => billables.filter((b) => inPeriod(b.date, period)), [billables, period]);

  const exportCsv = () => {
    const rows = periodRows;
    const header = ["Date", "Type", "Référence", "Client", "Type client", "Trajet", "Statut", "Montant HT", "Montant TTC"];
    const lines = rows.map((b) =>
      [
        new Date(b.date).toLocaleString("fr-FR"),
        b.type === "navette" ? "Navette" : "Course",
        b.label,
        b.client,
        b.clientKind ?? "",
        b.route.replace(" → ", " -> "),
        b.status,
        htOf(b.amount).toFixed(2),
        b.amount.toFixed(2),
      ]
        .map(toCsvValue)
        .join(",")
    );
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chiffre-affaires-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminPage
      eyebrow={<>Finances &amp; facturation · Suivi du revenu</>}
      title={<>Chiffre d&apos;affaires</>}
      actions={
        <>
          <button
            onClick={load}
            className="flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/15 hover:text-white"
          >
            <Calendar size={15} />
            {lastRefresh ? `Actualisé à ${new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(lastRefresh)}` : "Mise à jour en temps réel"}
          </button>
          <button
            onClick={exportCsv}
            className="flex items-center gap-2 rounded-lg bg-accent-dark px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent hover:text-white"
          >
            <Download size={15} />
            Exporter ({period === "mois" ? "ce mois" : PERIOD_LABEL[period].toLowerCase()})
          </button>
        </>
      }
    >

      <div className="flex flex-wrap gap-2">
        {(Object.keys(PERIOD_LABEL) as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${
              period === p ? "bg-accent-dark text-white" : "border border-line bg-white text-muted hover:text-ink"
            }`}
          >
            {PERIOD_LABEL[p]}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-orange-200 bg-orange-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-mono text-[10px] font-semibold tracking-[0.04em] text-accent-dark uppercase">
            {period === "mois"
              ? `Ce mois · ${new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date())}`
              : PERIOD_LABEL[period]}
          </div>
          <div className="mt-1 font-mono text-[28px] leading-none font-bold tracking-[-0.02em] text-ink tabular-nums">{eur(current)} TTC</div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted">
            <span className="font-mono font-bold text-ink">dont HT : {eur(htOf(current))}</span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {currentCount} course{currentCount > 1 ? "s" : ""} validée{currentCount > 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="rounded-lg border border-line bg-white px-4 py-3 sm:text-right">
          <div className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Cumul 6 mois</div>
          <div className="mt-1 font-mono text-[16px] font-bold text-ink tabular-nums">{eur(cumul6)} TTC</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] [&>*]:min-w-0">
        <div className="flex flex-col rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <h2 className="text-[15px] font-bold text-ink">Évolution du chiffre d&apos;affaires</h2>
          <p className="mt-0.5 text-[12.5px] font-medium text-muted">Comparatif navettes récurrentes vs courses ponctuelles, 6 derniers mois.</p>
          <div className="mt-3 flex items-center gap-4 text-[11.5px] font-semibold text-muted">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" /> Courses ponctuelles</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sky-700" /> Navettes récurrentes</span>
          </div>
          <div className="mt-4 flex h-[220px] items-end gap-3">
            {monthlySeries.map((m) => {
              const total = m.commandes + m.navettes;
              return (
                <div key={m.key} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-bold text-ink">{total > 0 ? `${total.toFixed(0)} €` : ""}</span>
                  <div className="flex w-full flex-col justify-end overflow-hidden rounded-t-md" style={{ height: "170px" }}>
                    {m.navettes > 0 && <div className="w-full bg-sky-700" style={{ height: `${(m.navettes / maxMonthly) * 170}px` }} />}
                    {m.commandes > 0 && <div className={`w-full ${m.key === currentMonthKey ? "bg-accent-dark" : "bg-accent"}`} style={{ height: `${(m.commandes / maxMonthly) * 170}px` }} />}
                    {total === 0 && <div className="w-full bg-paper" style={{ height: "4px" }} />}
                  </div>
                  <span className="text-[11px] font-semibold capitalize text-muted">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-bold text-ink">Répartition du chiffre d&apos;affaires</h3>
              <span className="rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold text-muted">{totalWithNavettes.toFixed(0)} €</span>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {(
                [
                  ["Navettes récurrentes", navettesShare, navettesEstimate, "bg-sky-700"],
                  ["Courses ponctuelles", ordersShare, ordersTotal, "bg-accent"],
                ] as const
              ).map(([label, pct, amount, dot]) => (
                <div key={label} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[12.5px] font-semibold text-muted">
                    <span className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${dot}`} />
                      {label}
                    </span>
                    <span className="font-mono text-ink">{amount.toFixed(0)} € ({pct} %)</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper">
                    <div className={`h-full rounded-full ${dot}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <h3 className="text-[13px] font-bold text-ink">Repères financiers</h3>
            <ul className="mt-3 flex flex-col gap-2.5 text-[12.5px] font-medium text-muted">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                Les montants excluent systématiquement les courses annulées.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                Chaque navette active compte pour une ligne, datée de sa dernière confirmation de dispatch.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                Le suivi des règlements n&apos;est pas encore connecté à un moyen de paiement.
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex flex-col rounded-xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        <div className="border-b border-line p-5">
          <div className="flex items-start justify-between gap-3"><h2 className="text-[15px] font-bold text-ink">Courses · {PERIOD_LABEL[period]}</h2><span className="rounded-full bg-paper px-2.5 py-1 text-[10.5px] font-semibold text-muted">{periodRows.length} ligne{periodRows.length > 1 ? "s" : ""}</span></div>
          <p className="mt-0.5 text-[12.5px] font-medium text-muted">
            {periodStart(period).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })} au{" "}
            {new Date(periodEnd(period).getTime() - 86400000).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
            {" "}· pros et particuliers payés, hors annulées et échouées.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="bg-paper text-left font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">
                <th className="p-4">Date / Réf.</th>
                <th className="p-4">Client</th>
                <th className="p-4">Trajet</th>
                <th className="p-4">Statut</th>
                <th className="p-4 text-right">Montant HT</th>
                <th className="p-4 text-right">Montant TTC</th>
              </tr>
            </thead>
            <tbody>
              {periodRows.slice(0, 100).map((b) => (
                <tr key={b.key} className="border-b border-line last:border-0">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${b.type === "navette" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-700"}`}>
                        {b.type === "navette" ? "Navette" : "Course"}
                      </span>
                      <span className="font-mono font-bold text-ink">{b.label}</span>
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-muted">
                      {new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(b.date))}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-ink">{b.client}</div>
                    {b.clientKind && (
                      <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold ${b.clientKind === "Pro" ? "bg-violet-50 text-violet-700" : "bg-sky-50 text-sky-700"}`}>
                        {b.clientKind}
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-muted">{b.route}</td>
                  <td className="p-4">
                    {b.type === "commande" && (b.status === "livree" || b.status === "delivered") ? (
                      b.paid ? (
                        <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10.5px] font-semibold text-green-700">Livrée · Payée</span>
                      ) : (
                        <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700">Livrée · Pas encore payée</span>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[10.5px] font-semibold text-green-700"><span className="h-1.5 w-1.5 rounded-full bg-green-500" />{STATUS_FR[b.status] ?? b.status}</span>
                    )}
                  </td>
                  <td className="p-4 text-right font-semibold text-muted tabular-nums">{htOf(b.amount).toFixed(2)} €</td>
                  <td className="p-4 text-right font-bold text-ink tabular-nums">{b.amount.toFixed(2)} €</td>
                </tr>
              ))}
              {periodRows.length === 0 && (
                <tr><td colSpan={6} className="p-6 text-center text-[13px] font-medium text-muted">Aucune course sur cette période.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {periodRows.length > 100 && (
          <div className="border-t border-line p-4 text-center text-[12.5px] font-medium text-muted">
            Affichage de 100 sur {periodRows.length} courses, l&apos;export CSV donne le détail complet.
          </div>
        )}
      </div>
    </AdminPage>
  );
}
