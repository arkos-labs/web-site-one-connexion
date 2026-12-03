"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { htOf } from "@/lib/price-display";
import { AdminPage } from "@/components/dashboard/ui";
import { useQueryParam } from "@/lib/use-query-state";
import { Calendar, Clock, Euro, Info, Pause, Plus, Search, ToggleRight } from "lucide-react";

type Navette = {
  id: string;
  user_id: string | null;
  name: string;
  pickup_address: string;
  dropoff_address: string;
  days_str: string | null;
  days_of_week: string[] | null;
  driver_id: string | null;
  tracking_code?: string | null;
  start_time: string | null;
  end_time: string | null;
  status: string;
  estimated_price: number | null;
  stops: { address: string; contact_name?: string; contact_phone?: string }[] | null;
  delivery_recipient: string | null;
  delivery_department: string | null;
  delivery_comment: string | null;
  delivered_at: string | null;
};

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "-";
}

export default function AdminNavettesPage() {
  return (
    <Suspense fallback={null}>
      <AdminNavettesPageInner />
    </Suspense>
  );
}

function AdminNavettesPageInner() {
  const supabase = createClient();
  const [navettes, setNavettes] = useState<Navette[]>([]);
  const [clients, setClients] = useState<Record<string, { full_name: string | null; company: string | null }>>({});
  const [filter, setFilter] = useQueryParam("filter", "all");
  const [search, setSearch] = useQueryParam("q", "");
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [driverNames, setDriverNames] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [{ data }, { data: profiles }, { data: drv }] = await Promise.all([
      supabase
        .from("navettes")
        .select("id, user_id, name, pickup_address, dropoff_address, days_str, days_of_week, driver_id, start_time, end_time, status, estimated_price, stops, delivery_recipient, delivery_department, delivery_comment, delivered_at")
        .order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, full_name"),
      supabase.from("drivers").select("id, name, auth_id"),
    ]);
    const dn: Record<string, string> = {};
    (drv ?? []).forEach((d: { id: string; name: string; auth_id: string | null }) => { dn[d.id] = d.name; if (d.auth_id) dn[d.auth_id] = d.name; });
    setDriverNames(dn);
    setNavettes(data ?? []);
    setClients(Object.fromEntries((profiles ?? []).map((p) => [p.id, { full_name: p.full_name }])));
    setLastRefresh(new Date());
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  // Navette sur devis : l'admin saisit le prix par passage (TTC) une fois la tournée étudiée.
  const saveQuote = async (id: string, value: string) => {
    const ttc = value.trim() === "" ? null : Math.round(Number(value.replace(",", ".")) * 100) / 100;
    if (ttc !== null && (!Number.isFinite(ttc) || ttc < 0)) return alert("Prix invalide.");
    const { error } = await supabase.from("navettes").update({ estimated_price: ttc }).eq("id", id);
    if (error) alert("Erreur : " + error.message);
    load();
  };

  const toggleStatus = async (id: string, current: string) => {
    const { error } = await supabase.from("navettes").update({ status: current === "active" ? "inactive" : "active" }).eq("id", id);
    if (error) alert("Erreur : " + error.message);
    load();
  };

  const total = navettes.length;
  const active = navettes.filter((n) => n.status === "active");
  const inactive = navettes.filter((n) => n.status !== "active");
  const monthlyEstimate = active.reduce((sum, n) => sum + (n.estimated_price ?? 0), 0);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return navettes.filter((n) => {
      if (filter === "active" && n.status !== "active") return false;
      if (filter === "inactive" && n.status === "active") return false;
      if (!q) return true;
      const client = n.user_id ? clients[n.user_id] : null;
      return (
        n.name.toLowerCase().includes(q) ||
        n.pickup_address.toLowerCase().includes(q) ||
        n.dropoff_address.toLowerCase().includes(q) ||
        (client?.full_name ?? "").toLowerCase().includes(q)
      );
    });
  }, [navettes, filter, search, clients]);

  const DAY_CHIPS: [string, string][] = [["mon", "L"], ["tue", "M"], ["wed", "M"], ["thu", "J"], ["fri", "V"], ["sat", "S"], ["sun", "D"]];
  const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;
  const missingQuotes = navettes.filter((n) => n.estimated_price == null).length;

  return (
    <AdminPage
      eyebrow={<>Gestion de flotte · Contrats récurrents</>}
      title={<>Navettes récurrentes</>}
      actions={
        <>
          <button
            onClick={load}
            className="flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/15 hover:text-white"
          >
            <Clock size={14} />
            {lastRefresh ? `Actualisé à ${new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(lastRefresh)}` : "Mise à jour en temps réel"}
          </button>
          <Link
            href="/admin/clients"
            className="flex items-center gap-2 rounded-lg bg-accent-dark px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent hover:text-white"
          >
            <Plus size={14} />
            Nouvelle navette
          </Link>
        </>
      }
    >
      <div className="flex items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-[12.5px] font-medium text-ink">
        <Info size={15} className="shrink-0 text-accent-dark" />
        <span>
          Ceci gère les modèles de navettes (jours, adresses, statut). Pour attribuer un chauffeur à une navette du jour, direction{" "}
          <Link href="/admin/dispatch" className="font-semibold text-accent-dark underline">Courses &amp; dispatch</Link>.
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Calendar} tone="gray" label="Total navettes" value={String(total)} sub="Tous statuts confondus" />
        <StatCard icon={ToggleRight} tone="green" label="Actives" value={String(active.length)} sub="En service cette semaine" />
        <StatCard icon={Pause} tone="gray" label="Inactives" value={String(inactive.length)} sub="En pause temporaire" />
        <StatCard
          icon={Euro}
          tone="orange"
          label="Estimation mensuelle"
          value={eur(monthlyEstimate)}
          sub={`${eur(htOf(monthlyEstimate))} HT · Navettes actives${missingQuotes ? ` · ${missingQuotes} devis à faire` : ""}`}
          plain
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {([
            ["all", "Toutes", total],
            ["active", "Actives", active.length],
            ["inactive", "Inactives", inactive.length],
          ] as const).map(([key, label, count]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${
                filter === key ? "bg-ink text-white" : "border border-line bg-white text-muted hover:text-ink"
              }`}
            >
              {label}
              <span className={`rounded-full px-1.5 py-0.5 text-[10.5px] ${filter === key ? "bg-white/20" : "bg-paper"}`}>{count}</span>
            </button>
          ))}
        </div>
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-label" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher navette, client, adresse…"
            className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-[12.5px] font-medium text-ink placeholder:text-label sm:w-[260px]"
          />
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-paper font-mono text-[10px] tracking-[0.04em] text-label uppercase">
                <th className="px-4 py-3 font-semibold">Modèle &amp; client</th>
                <th className="px-2 py-3 font-semibold">Itinéraire</th>
                <th className="px-2 py-3 font-semibold">Jours &amp; heure</th>
                <th className="px-2 py-3 font-semibold">Chauffeur habituel</th>
                <th className="px-2 py-3 font-semibold">Statut</th>
                <th className="px-2 py-3 text-right font-semibold">Mensuel TTC</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[13px] font-medium text-muted">Aucune navette dans ce filtre.</td>
                </tr>
              )}
              {visible.map((n) => {
                const client = n.user_id ? clients[n.user_id] : null;
                const clientName = client?.full_name || "Client particulier";
                const stops = Array.isArray(n.stops) ? n.stops : [];
                const totalPoints = 2 + stops.length;
                const isOpen = expanded === n.id;
                const days = Array.isArray(n.days_of_week) ? n.days_of_week : [];
                const isActive = n.status === "active";
                const driver = n.driver_id ? driverNames[n.driver_id] : null;
                return (
                  <React.Fragment key={n.id}>
                    <tr className="border-t border-line align-middle">
                      <td className="px-4 py-3">
                        <div className="text-[12.5px] font-bold text-ink">{n.name}</div>
                        <div className="font-mono text-[10.5px] text-label">
                          {n.user_id ? (
                            <Link href={`/admin/clients/${n.user_id}`} className="text-label hover:text-ink">{clientName}</Link>
                          ) : "Client inconnu"}
                        </div>
                      </td>
                      <td className="px-2 py-3">
                        <div className="text-[12px] font-semibold text-ink">{n.pickup_address} <span className="text-label">→</span> {n.dropoff_address}</div>
                        {totalPoints > 2 && <div className="text-[10.5px] text-label">{totalPoints} points</div>}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3">
                        {days.length > 0 ? (
                          <span className="inline-flex gap-0.5 align-middle" title={n.days_str ?? undefined}>
                            {DAY_CHIPS.map(([id, letter]) => (
                              days.includes(id) ? (
                                <span key={id} className="rounded bg-paper px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink">{letter}</span>
                              ) : null
                            ))}
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted">{n.days_str || "Jours non définis"}</span>
                        )}
                        {n.start_time && <span className="ml-2 font-mono text-[11px] text-label">{n.start_time.slice(0, 5)}</span>}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-[12px] font-medium text-ink">
                        {driver ?? <span className="text-muted">Non attribué</span>}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[10.5px] font-semibold text-green-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Active
                          </span>
                        ) : n.status === "en_attente" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10.5px] font-semibold text-amber-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> À confirmer
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 text-[10.5px] font-semibold text-muted">
                            <span className="h-1.5 w-1.5 rounded-full bg-label" /> En pause
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-right font-mono text-[12.5px] font-bold text-ink tabular-nums">
                        {n.estimated_price != null ? eur(n.estimated_price) : <span className="font-sans text-[11px] font-semibold text-accent-dark">Devis à faire</span>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {isActive ? (
                          <button
                            onClick={() => setExpanded(isOpen ? null : n.id)}
                            className="rounded-md border border-line px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-paper"
                          >
                            Modifier
                          </button>
                        ) : (
                          <button
                            onClick={() => toggleStatus(n.id, n.status)}
                            className="rounded-md bg-accent-dark px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-accent hover:text-white"
                          >
                            {n.status === "en_attente" ? "Activer" : "Réactiver"}
                          </button>
                        )}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-paper/60">
                        <td colSpan={7} className="px-4 py-4">
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="min-w-0 flex-1">
                              <div className="mb-3 font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Itinéraire ({totalPoints} points)</div>
                              <div className="relative pl-5">
                                <div className="absolute left-[7px] top-1 bottom-1 w-px bg-line" />
                                <div className="mb-2.5 flex items-start gap-3">
                                  <div className="relative z-10 -ml-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-green-500"><div className="h-1.5 w-1.5 rounded-full bg-white" /></div>
                                  <div>
                                    <div className="text-[12px] font-bold text-ink">{n.pickup_address}</div>
                                    <div className="text-[11px] text-muted">Départ</div>
                                  </div>
                                </div>
                                {stops.map((stop, i) => (
                                  <div key={i} className="mb-2.5 flex items-start gap-3">
                                    <div className="relative z-10 -ml-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500"><span className="text-[8px] font-bold text-white">{i + 1}</span></div>
                                    <div>
                                      <div className="text-[12px] font-semibold text-ink">{stop.address}</div>
                                      {stop.contact_name && <div className="text-[11px] text-muted">{stop.contact_name}{stop.contact_phone ? ` · ${stop.contact_phone}` : ""}</div>}
                                    </div>
                                  </div>
                                ))}
                                <div className="flex items-start gap-3">
                                  <div className="relative z-10 -ml-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-500"><div className="h-1.5 w-1.5 rounded-full bg-white" /></div>
                                  <div>
                                    <div className="text-[12px] font-bold text-ink">{n.dropoff_address}</div>
                                    <div className="text-[11px] text-muted">Arrivée</div>
                                  </div>
                                </div>
                              </div>
                              {(n.delivery_recipient || n.delivery_department) && (
                                <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-[11px] text-emerald-700">
                                  <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-emerald-500">Dernière livraison {n.delivered_at && `- ${new Date(n.delivered_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`}</p>
                                  {n.delivery_recipient && <p>Déposé à: <strong>{n.delivery_recipient}</strong></p>}
                                  {n.delivery_department && <p>Lieu / Service: <strong>{n.delivery_department}</strong></p>}
                                  {n.delivery_comment && <p className="mt-0.5 italic">{n.delivery_comment}</p>}
                                </div>
                              )}
                            </div>
                            <div className="flex shrink-0 flex-col gap-3">
                              <div>
                                <label htmlFor={`quote-${n.id}`} className={`block font-mono text-[10px] font-semibold tracking-[0.04em] uppercase ${n.estimated_price == null ? "text-accent-dark" : "text-label"}`}>
                                  {n.estimated_price == null ? "Devis à faire" : "Devis · passage"}
                                </label>
                                <div className="mt-1 flex items-center gap-1">
                                  <input
                                    id={`quote-${n.id}`}
                                    key={`${n.id}-${n.estimated_price ?? ""}`}
                                    type="text"
                                    inputMode="decimal"
                                    defaultValue={n.estimated_price != null ? String(n.estimated_price).replace(".", ",") : ""}
                                    placeholder="Prix"
                                    onBlur={(e) => {
                                      if (e.target.value !== (n.estimated_price != null ? String(n.estimated_price).replace(".", ",") : "")) saveQuote(n.id, e.target.value);
                                    }}
                                    onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
                                    className="h-8 w-24 rounded-lg border border-line bg-white px-2 text-right text-[13px] font-bold text-ink tabular-nums focus:border-accent focus:outline-none"
                                  />
                                  <span className="text-[12px] font-semibold text-muted">€ TTC</span>
                                </div>
                                {n.estimated_price != null && <div className="mt-1 text-[11px] font-medium text-muted">{htOf(n.estimated_price).toFixed(2)} € HT</div>}
                              </div>
                              <button
                                onClick={() => toggleStatus(n.id, n.status)}
                                className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-ink hover:bg-paper"
                              >
                                <Pause size={13} /> Mettre en pause
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AdminPage>
  );
}

const TONES = {
  gray: { box: "bg-paper text-muted", dot: "bg-label" },
  green: { box: "bg-green-100 text-green-600", dot: "bg-green-500" },
  orange: { box: "bg-orange-100 text-accent", dot: "bg-accent" },
} as const;

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
  plain = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  tone: keyof typeof TONES;
  plain?: boolean;
}) {
  const t = TONES[tone];
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] leading-tight font-semibold tracking-[0.04em] text-label uppercase">{label}</div>
          <div className="mt-1 font-mono text-[24px] leading-none font-bold tracking-[-0.02em] text-ink tabular-nums">{value}</div>
        </div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${t.box}`}>
          <Icon size={16} strokeWidth={2.25} />
        </div>
      </div>
      {sub && (
        <div className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug font-medium text-muted">
          {!plain && <span className={`mt-[4px] h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} />}
          <span className="min-w-0">{sub}</span>
        </div>
      )}
    </div>
  );
}
