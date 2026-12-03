"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { htOf, orderAmountTTC } from "@/lib/price-display";
import { isRevenueOrder } from "@/lib/revenue";
import { Clock, Euro, Package, Plus, Truck, Users } from "lucide-react";

type DriverRow = {
  id: string;
  name: string;
  phone: string | null;
  vehicle: string | null;
  status: "disponible" | "en_course" | "hors_service";
};

type ActiveOrder = {
  id: string;
  code: string;
  time: string;
  client: string;
  route: string;
  driverId: string | null;
  status: string;
  amount: number | null;
};

type AlertItem = {
  key: string;
  title: string;
  time: string;
  body: string;
  cta: string;
  href: string;
};

type Stats = {
  caJour: number;
  caHier: number;
  ordersJour: number;
  coursesEnCours: number;
  chauffeursDispo: number;
  chauffeursEnCourse: number;
  navettesNonDispatchees: number;
  awaitingAcceptance: number;
};

const TODAY_LABEL = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
})
  .format(new Date())
  .toUpperCase();

const WEEKDAY_IDS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const todayId = () => WEEKDAY_IDS[new Date().getDay()];
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const todayDateStr = () => new Date().toISOString().slice(0, 10);

const EUR = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const EUR0 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const eur = (n: number) => `${EUR.format(n)} €`;
const eurShort = (n: number) => `${EUR0.format(n)} €`;

const WEEKDAY_SHORT = new Intl.DateTimeFormat("fr-FR", { weekday: "short" });

function initialsOf(name: string) {
  return name.split(" ").filter(Boolean).map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function timeOf(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

const shortAddr = (a: string | null | undefined) => (a ?? "").split(",").slice(-2)[0]?.trim() || (a ?? "").split(",")[0] || "—";

const ACTIVE_STATUSES = ["en_attente", "assigned", "driver_accepted", "confirmee", "en_cours"];

export default function AdminOverviewPage() {
  const supabase = createClient();
  const [stats, setStats] = useState<Stats | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [active, setActive] = useState<ActiveOrder[]>([]);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [daily, setDaily] = useState<Record<string, number>>({});
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [range, setRange] = useState<7 | 30>(7);
  const [tab, setTab] = useState<"all" | "assign">("all");

  const load = useCallback(async () => {
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - 29);
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [orders30, activeOrders, navettesCount, navettesPending, driversData] = await Promise.all([
      supabase
        .from("orders")
        .select("price_estimate, amount_due, pickup_address, dropoff_address, delai, status, payment_mode, billing_status, source, client_type, created_at")
        .gte("created_at", since.toISOString())
        .neq("status", "annulee")
        .limit(3000),
      supabase
        .from("orders")
        .select("id, tracking_code, pickup_address, dropoff_address, created_at, user_id, contact_name, driver_id, status, price_estimate, amount_due, delai, payment_mode, billing_status, source, client_type")
        .in("status", ACTIVE_STATUSES)
        .order("created_at", { ascending: false })
        .limit(60),
      supabase
        .from("navettes")
        .select("id", { count: "exact", head: true })
        .eq("status", "active")
        .contains("days_of_week", [todayId()])
        .or(`driver_id.is.null,last_dispatch_date.is.null,last_dispatch_date.neq.${todayDateStr()}`),
      supabase
        .from("navettes")
        .select("id, name, pickup_address, dropoff_address, created_at")
        .eq("status", "active")
        .contains("days_of_week", [todayId()])
        .or(`driver_id.is.null,last_dispatch_date.is.null,last_dispatch_date.neq.${todayDateStr()}`)
        .order("created_at", { ascending: false })
        .limit(3),
      supabase.from("drivers").select("id, name, phone, vehicle, status").order("name"),
    ]);

    // CA par jour : pros à 30 jours et particuliers payés (règle dans lib/revenue.ts).
    const byDay: Record<string, number> = {};
    let ordersJour = 0;
    const todayK = dayKey(new Date());
    const y = new Date();
    y.setDate(y.getDate() - 1);
    const yesterdayK = dayKey(y);
    for (const o of (orders30.data ?? []).filter(isRevenueOrder)) {
      const k = dayKey(new Date(o.created_at));
      byDay[k] = (byDay[k] ?? 0) + (orderAmountTTC(o) ?? 0);
      if (k === todayK) ordersJour += 1;
    }

    const rows = activeOrders.data ?? [];
    const userIds = [...new Set(rows.map((o) => o.user_id).filter(Boolean))];
    const [{ data: profileRows }, { data: clientRows }] = userIds.length
      ? await Promise.all([
          supabase.from("profiles").select("id, full_name").in("id", userIds),
          supabase.from("clients").select("id, company_name").in("id", userIds),
        ])
      : [{ data: [] as { id: string; full_name: string | null }[] }, { data: [] as { id: string; company_name: string | null }[] }];
    const companyById = new Map((clientRows ?? []).map((c) => [c.id, c.company_name]));
    const nameById = new Map((profileRows ?? []).map((p: { id: string; full_name: string | null }) => [p.id, p.full_name]));

    // Courses à accepter : seulement celles dont le paiement est passé ou facturable.
    const visible = rows.filter((o) => o.status !== "en_attente" || isRevenueOrder(o));
    const activeList: ActiveOrder[] = visible.map((o) => ({
      id: o.id,
      code: o.tracking_code ?? o.id.slice(0, 8),
      time: timeOf(o.created_at),
      client: (o.user_id && (companyById.get(o.user_id) || nameById.get(o.user_id))) || o.contact_name || "Client particulier",
      route: `${shortAddr(o.pickup_address)} → ${shortAddr(o.dropoff_address)}`,
      driverId: o.driver_id,
      status: o.status,
      amount: orderAmountTTC(o),
    }));

    const unassigned = visible.filter((o) => !o.driver_id && (o.status === "en_attente" || o.status === "confirmee"));
    const driverRows = (driversData.data ?? []) as DriverRow[];

    const alertItems: AlertItem[] = [
      ...unassigned.slice(0, 3).map((o) => ({
        key: `o-${o.id}`,
        title: `Course #${o.tracking_code ?? o.id.slice(0, 8)} sans chauffeur`,
        time: timeOf(o.created_at),
        body: `${shortAddr(o.pickup_address)} → ${shortAddr(o.dropoff_address)}. ${driverRows.filter((d) => d.status === "disponible").length} chauffeur(s) disponible(s).`,
        cta: "Assigner maintenant",
        href: "/admin/dispatch",
      })),
      ...(navettesPending.data ?? []).map((n) => ({
        key: `n-${n.id}`,
        title: `Navette ${n.name} à dispatcher`,
        time: timeOf(n.created_at),
        body: `${shortAddr(n.pickup_address)} → ${shortAddr(n.dropoff_address)}. Navette récurrente prévue aujourd'hui.`,
        cta: "Ouvrir le dispatch",
        href: "/admin/dispatch",
      })),
    ];

    setStats({
      caJour: byDay[todayK] ?? 0,
      caHier: byDay[yesterdayK] ?? 0,
      ordersJour,
      coursesEnCours: rows.filter((o) => o.status === "en_cours").length,
      chauffeursDispo: driverRows.filter((d) => d.status === "disponible").length,
      chauffeursEnCourse: driverRows.filter((d) => d.status === "en_course").length,
      navettesNonDispatchees: navettesCount.count ?? 0,
      awaitingAcceptance: unassigned.length,
    });
    setDaily(byDay);
    setActive(activeList);
    setAlerts(alertItems);
    setDrivers(driverRows);
    setLastRefresh(new Date());
  }, [supabase]);

  useEffect(() => {
    load();
    const channel = supabase
      .channel("admin-driver-status-dashboard")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "drivers" }, (payload) => {
        setDrivers((prev) => prev.map((d) => (d.id === (payload.new as any).id ? { ...d, status: (payload.new as any).status } : d)));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load, supabase]);

  const totalADispatcher = (stats?.awaitingAcceptance ?? 0) + (stats?.navettesNonDispatchees ?? 0);
  const driversOnDuty = drivers.filter((d) => d.status !== "hors_service");
  const driverName = (id: string | null) => (id ? drivers.find((d) => d.id === id)?.name ?? "—" : null);

  const series = useMemo(() => {
    const out: { key: string; label: string; value: number; today: boolean }[] = [];
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = dayKey(d);
      out.push({
        key: k,
        label: i === 0 ? "Auj." : range === 7 ? WEEKDAY_SHORT.format(d).replace(".", "").replace(/^./, (c) => c.toUpperCase()) : String(d.getDate()),
        value: daily[k] ?? 0,
        today: i === 0,
      });
    }
    return out;
  }, [daily, range]);
  const total = series.reduce((s, p) => s + p.value, 0);
  const max = Math.max(...series.map((p) => p.value), 1);
  const countInRange = series.filter((p) => p.value > 0).length;
  const evo = stats && stats.caHier > 0 ? Math.round(((stats.caJour - stats.caHier) / stats.caHier) * 100) : null;

  const shownActive = tab === "assign" ? active.filter((o) => !o.driverId) : active;
  const toAssignCount = active.filter((o) => !o.driverId).length;

  return (
    <div className="flex flex-col gap-4">
      {/* En-tête */}
      <header className="relative flex flex-col gap-3 overflow-hidden rounded-2xl bg-ink px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-accent" />
        <div>
          <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold tracking-[0.04em] text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            TABLEAU DE BORD · {TODAY_LABEL}
          </div>
          <h1 className="mt-2 text-[22px] leading-none font-extrabold tracking-tight text-white">Vue d&apos;ensemble</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={load}
            className="flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/15"
          >
            <Clock size={14} />
            {lastRefresh ? `Actualisé à ${timeOf(lastRefresh.toISOString())}` : "Mise à jour en temps réel"}
          </button>
          <Link
            href="/admin/courses?new=1"
            className="flex items-center gap-2 rounded-lg bg-accent-dark px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent hover:text-white"
          >
            <Plus size={14} />
            Nouvelle course
          </Link>
        </div>
      </header>

      {/* Chiffres clés */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          tone="orange"
          icon={Euro}
          label="CA du jour"
          value={stats ? eur(stats.caJour) : "…"}
          sub={
            stats ? (
              <>
                {evo !== null && <b className={`mr-1.5 ${evo >= 0 ? "text-green-600" : "text-red-600"}`}>{evo >= 0 ? "+" : ""}{evo} %</b>}
                {EUR.format(htOf(stats.caJour))} € HT · {stats.ordersJour} course{stats.ordersJour > 1 ? "s" : ""}
              </>
            ) : null
          }
        />
        <StatCard
          tone="blue"
          icon={Truck}
          label="Courses en cours"
          value={stats ? String(stats.coursesEnCours) : "…"}
          sub={stats ? <Dot color="bg-sky-600">{stats.coursesEnCours === 0 ? "Flotte inactive actuellement" : `${stats.coursesEnCours} en circulation`}</Dot> : null}
        />
        <StatCard
          tone="green"
          icon={Users}
          label="Chauffeurs en ligne"
          value={
            stats ? (
              <>
                {stats.chauffeursDispo + stats.chauffeursEnCourse}
                <span className="text-[13px] font-medium text-label"> / {drivers.length}</span>
              </>
            ) : (
              "…"
            )
          }
          sub={stats ? <Dot color="bg-green-500">{stats.chauffeursDispo} disponible{stats.chauffeursDispo > 1 ? "s" : ""} · {stats.chauffeursEnCourse} en course</Dot> : null}
        />
        <StatCard
          tone="amber"
          icon={Package}
          label="À traiter"
          value={stats ? String(totalADispatcher) : "…"}
          sub={
            stats ? (
              <Dot color="bg-accent">
                {totalADispatcher === 0
                  ? "Rien à traiter"
                  : [
                      stats.awaitingAcceptance ? `${stats.awaitingAcceptance} course${stats.awaitingAcceptance > 1 ? "s" : ""} sans chauffeur` : "",
                      stats.navettesNonDispatchees ? `${stats.navettesNonDispatchees} navette${stats.navettesNonDispatchees > 1 ? "s" : ""} à dispatcher` : "",
                    ].filter(Boolean).join(" · ")}
              </Dot>
            ) : null
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="flex min-w-0 flex-col gap-4">
          {/* Évolution du chiffre d'affaires */}
          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-bold text-ink">Évolution du chiffre d&apos;affaires</h2>
                <p className="mt-0.5 text-[11px] font-medium text-label">
                  {eur(total)} TTC sur les {range} derniers jours · Panier moyen {eur(countInRange ? total / countInRange : 0)}
                </p>
              </div>
              <div className="flex shrink-0 rounded-lg border border-line p-0.5 text-[11px] font-semibold">
                {([7, 30] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`rounded-md px-2.5 py-1 transition-colors ${range === r ? "bg-paper text-ink" : "text-muted hover:text-ink"}`}
                  >
                    {r} jours
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 flex h-[190px] items-end gap-3 border-b border-line px-1">
              {series.map((p) => (
                <div key={p.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                  {range === 7 && <span className="font-mono text-[10px] font-semibold text-muted tabular-nums">{p.value > 0 ? eurShort(p.value) : ""}</span>}
                  <div
                    className={`w-full max-w-[56px] rounded-t-md ${p.today ? "bg-accent" : "bg-[#E8E8E8]"}`}
                    style={{ height: `${Math.max((p.value / max) * (range === 7 ? 140 : 160), p.value > 0 ? 4 : 2)}px` }}
                    title={`${p.key} · ${eur(p.value)}`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-3 px-1">
              {series.map((p, i) => (
                <div key={p.key} className={`min-w-0 flex-1 text-center text-[10.5px] font-medium ${p.today ? "text-ink" : "text-label"}`}>
                  {range === 7 || i % 5 === 0 || p.today ? p.label : ""}
                </div>
              ))}
            </div>
          </section>

          {/* Courses en cours */}
          <section className="rounded-2xl border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-bold text-ink">Courses en cours</h2>
                <span className="rounded-full bg-paper px-2 py-0.5 text-[10.5px] font-semibold text-muted">{active.length} active{active.length > 1 ? "s" : ""}</span>
              </div>
              <div className="flex items-center gap-1 text-[11.5px] font-semibold">
                <button onClick={() => setTab("all")} className={`rounded-md px-2.5 py-1 ${tab === "all" ? "bg-[#FFF1E8] text-accent-dark" : "text-muted hover:text-ink"}`}>
                  Toutes
                </button>
                <button onClick={() => setTab("assign")} className={`rounded-md px-2.5 py-1 ${tab === "assign" ? "bg-[#FFF1E8] text-accent-dark" : "text-muted hover:text-ink"}`}>
                  À assigner ({toAssignCount})
                </button>
                <Link href="/admin/dispatch" className="rounded-md px-2.5 py-1 text-muted hover:text-ink">
                  Dispatch →
                </Link>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-paper font-mono text-[10px] tracking-[0.04em] text-label uppercase">
                    <th className="px-3 py-2.5 font-semibold">Course</th>
                    <th className="px-2 py-2.5 font-semibold">Trajet</th>
                    <th className="px-2 py-2.5 font-semibold">Chauffeur</th>
                    <th className="px-2 py-2.5 font-semibold">Statut</th>
                    <th className="px-2 py-2.5 text-right font-semibold">Montant</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {shownActive.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-[13px] font-medium text-label">
                        Aucune course à afficher.
                      </td>
                    </tr>
                  )}
                  {shownActive.slice(0, 8).map((o) => {
                    const name = driverName(o.driverId);
                    const st = statusOf(o);
                    return (
                      <tr key={o.id} className="border-t border-line">
                        <td className="whitespace-nowrap px-3 py-3">
                          <div className="font-mono text-[11px] font-bold text-ink">#{o.code}</div>
                          <div className="font-mono text-[10.5px] text-label">{o.time}</div>
                        </td>
                        <td className="px-2 py-3">
                          <div className="text-[12.5px] font-bold text-ink">{o.client}</div>
                          <div className="text-[10.5px] text-label">{o.route}</div>
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 text-[12.5px] font-medium text-ink">
                          {name ?? <span className="text-muted">Non assigné</span>}
                        </td>
                        <td className="whitespace-nowrap px-2 py-3">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${st.cls}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                            {st.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 text-right font-mono text-[12.5px] font-bold text-ink tabular-nums">{o.amount != null ? eur(o.amount) : "—"}</td>
                        <td className="whitespace-nowrap px-3 py-3 text-right">
                          {o.driverId ? (
                            <Link href="/admin/courses" className="rounded-md border border-line px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-paper">
                              Suivre
                            </Link>
                          ) : (
                            <Link href="/admin/dispatch" className="rounded-md bg-accent-dark px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-accent hover:text-white">
                              Assigner
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {/* Alertes */}
          <section className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-ink">Alertes à traiter</h2>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-bold text-amber-800">{alerts.length}</span>
            </div>
            <div className="mt-3 flex flex-col gap-2.5">
              {alerts.length === 0 && <p className="rounded-xl bg-paper px-3.5 py-6 text-center text-[12.5px] font-medium text-label">Rien à traiter pour le moment.</p>}
              {alerts.map((a) => (
                <div key={a.key} className="rounded-xl border border-line bg-paper px-3.5 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[12.5px] leading-snug font-bold text-ink">{a.title}</div>
                    <span className="shrink-0 font-mono text-[10.5px] font-bold text-accent-dark">{a.time}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-muted">{a.body}</p>
                  <Link
                    href={a.href}
                    className="mt-2.5 inline-block rounded-md bg-accent-dark px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-accent hover:text-white"
                  >
                    {a.cta}
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Chauffeurs en ligne */}
          <section className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[15px] font-bold text-ink">Chauffeurs en ligne</h2>
                <p className="mt-0.5 text-[11px] font-medium text-label">
                  {stats?.chauffeursDispo ?? 0} disponible{(stats?.chauffeursDispo ?? 0) > 1 ? "s" : ""} pour dispatch immédiat
                </p>
              </div>
              <Link href="/admin/chauffeurs" className="text-[11px] font-bold text-accent-dark hover:underline">
                Tous ({drivers.length})
              </Link>
            </div>
            <div className="mt-2 flex flex-col">
              {driversOnDuty.length === 0 && <p className="py-5 text-center text-[12.5px] font-medium text-label">Aucun chauffeur en ligne.</p>}
              {driversOnDuty.slice(0, 5).map((d, i) => (
                <div key={d.id} className={`flex items-center gap-3 py-2.5 ${i > 0 ? "border-t border-line" : ""}`}>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper text-[10.5px] font-bold text-muted">{initialsOf(d.name)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px] font-bold text-ink">{d.name}</div>
                    <div className="truncate text-[10.5px] text-label">{d.vehicle || "Véhicule non renseigné"}</div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${
                      d.status === "disponible" ? "bg-green-100 text-green-700" : "bg-sky-100 text-sky-700"
                    }`}
                  >
                    {d.status === "disponible" ? "Disponible" : "En course"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function statusOf(o: ActiveOrder): { label: string; cls: string; dot: string } {
  if (o.status === "en_cours") return { label: "En course", cls: "bg-sky-100 text-sky-700", dot: "bg-sky-600" };
  if (!o.driverId) return { label: "À assigner", cls: "bg-amber-100 text-amber-800", dot: "bg-amber-500" };
  return { label: "Assignée", cls: "bg-green-100 text-green-700", dot: "bg-green-500" };
}

function Dot({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${color}`} />
      {children}
    </span>
  );
}

const TONES = {
  orange: "bg-orange-100 text-accent",
  blue: "bg-sky-100 text-sky-600",
  green: "bg-green-100 text-green-600",
  amber: "bg-amber-100 text-amber-600",
};

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  tone: keyof typeof TONES;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">{label}</div>
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${TONES[tone]}`}>
          <Icon size={15} strokeWidth={2.25} />
        </div>
      </div>
      <div className="mt-1.5 text-[26px] leading-none font-extrabold tracking-[-0.02em] text-ink tabular-nums">{value}</div>
      {sub && <div className="mt-2.5 text-[10.5px] leading-snug font-medium text-muted">{sub}</div>}
    </div>
  );
}
