"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AdminPage } from "@/components/dashboard/ui";
import { Clock, Eye, Timer } from "lucide-react";

type Row = { event_date: string; path: string; visits: number; seconds: number };
type Range = 7 | 30;

/** Durée lisible : « 2 min 40 » ou « 35 s ». */
function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m} min ${String(s).padStart(2, "0")}` : `${s} s`;
}

export default function AdminTraficPage() {
  const supabase = createClient();
  const [range, setRange] = useState<Range>(7);
  const [rows, setRows] = useState<Row[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const since = new Date();
    since.setDate(since.getDate() - range + 1);
    const { data } = await supabase
      .from("site_time_daily")
      .select("event_date, path, visits, seconds")
      .gte("event_date", since.toISOString().slice(0, 10))
      .order("event_date", { ascending: false });
    setRows((data ?? []) as Row[]);
    setLoaded(true);
  }, [supabase, range]);

  useEffect(() => {
    load();
  }, [load]);

  // Agrégat par page sur la période : passages et temps moyen. Aucune ligne par personne.
  const byPage = useMemo(() => {
    const map = new Map<string, { path: string; visits: number; seconds: number }>();
    for (const r of rows) {
      const cur = map.get(r.path) ?? { path: r.path, visits: 0, seconds: 0 };
      cur.visits += r.visits;
      cur.seconds += r.seconds;
      map.set(r.path, cur);
    }
    return [...map.values()].sort((a, b) => b.visits - a.visits);
  }, [rows]);

  const totalVisits = byPage.reduce((sum, p) => sum + p.visits, 0);
  const totalSeconds = byPage.reduce((sum, p) => sum + p.seconds, 0);
  const avgSeconds = totalVisits ? totalSeconds / totalVisits : 0;

  return (
    <AdminPage
      eyebrow={<>Audience · Vue globale</>}
      title={<>Trafic du site</>}
      actions={
        <div className="flex gap-2">
          {([7, 30] as Range[]).map((d) => (
            <button
              key={d}
              onClick={() => setRange(d)}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                range === d ? "bg-accent-dark text-white" : "bg-white/10 text-white hover:bg-white/15"
              }`}
            >
              {d} jours
            </button>
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <Card icon={Eye} box="bg-orange-100 text-accent" label="Pages consultées" value={totalVisits.toLocaleString("fr-FR")} sub={`Sur les ${range} derniers jours`} />
        <Card icon={Timer} box="bg-sky-100 text-sky-600" label="Temps moyen par page" value={formatDuration(avgSeconds)} sub="Durée moyenne de lecture" />
        <Card icon={Clock} box="bg-green-100 text-green-600" label="Temps total passé" value={formatDuration(totalSeconds)} sub="Cumul des sessions actives" />
      </div>

      <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        <div className="flex items-start justify-between gap-3 p-5">
          <div>
            <h2 className="text-[15px] font-bold text-ink">Pages les plus vues · {range} derniers jours</h2>
            <p className="mt-0.5 text-[12px] font-medium text-muted">Mesure agrégée par page et par jour : aucun identifiant de visiteur n&apos;est enregistré.</p>
          </div>
          <span className="shrink-0 rounded-full bg-paper px-2.5 py-1 text-[10.5px] font-semibold text-muted">{byPage.length} page{byPage.length > 1 ? "s" : ""}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="bg-paper text-left font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">
                <th className="px-5 py-3">Page</th>
                <th className="px-5 py-3 text-right">Vues</th>
                <th className="px-5 py-3 text-right">Temps moyen</th>
              </tr>
            </thead>
            <tbody>
              {byPage.map((p) => (
                <tr key={p.path} className="border-b border-line last:border-0">
                  <td className="px-5 py-3.5 font-mono text-[12px] font-medium text-ink">{p.path}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-[12.5px] font-bold tabular-nums text-ink">{p.visits}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-[12px] tabular-nums text-muted">{formatDuration(p.visits ? p.seconds / p.visits : 0)}</td>
                </tr>
              ))}
              {loaded && byPage.length === 0 && (
                <tr>
                  <td colSpan={3} className="p-6 text-center text-[13px] font-medium text-muted">Aucune donnée sur cette période.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPage>
  );
}

function Card({ icon: Icon, box, label, value, sub }: { icon: React.ElementType; box: string; label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-2.5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[9px] leading-tight font-semibold tracking-[0.04em] text-label uppercase sm:text-[10px]">{label}</div>
          <div className="mt-1 font-mono text-[18px] leading-none font-bold tracking-[-0.02em] text-ink tabular-nums sm:text-[26px]">{value}</div>
        </div>
        <div className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-full sm:flex ${box}`}>
          <Icon size={16} strokeWidth={2.25} />
        </div>
      </div>
      <div className="mt-2 text-[10px] leading-snug font-medium text-muted sm:mt-3 sm:text-[11px]">{sub}</div>
    </div>
  );
}
