"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { htOf, orderAmountTTC } from "@/lib/price-display";
import { isRevenueOrder } from "@/lib/revenue";
import { AdminPage } from "@/components/dashboard/ui";
import { Clock, Euro, Package, Plus, Truck, Users } from "lucide-react";

type PendingItem = {
  key: string;
  id: string;
  type: "commande" | "navette";
  label: string;
  clientName: string;
  pickup: string;
  dropoff: string;
  createdAt: string;
};

type DriverRow = {
  id: string;
  name: string;
  phone: string | null;
  vehicle: string | null;
  status: "disponible" | "en_course" | "hors_service";
};

type LiveCourse = {
  id: string;
  code: string;
  time: string;
  pickup: string;
  dropoff: string;
  driver: string | null;
  status: string;
  amount: number;
};

type Stats = {
  caJour: number;
  ordersFactureesJour: number;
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
}).format(new Date());

// Correspond aux ids stockés dans navettes.days_of_week (cf. app/dashboard/navettes/page.tsx).
const WEEKDAY_IDS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const todayId = () => WEEKDAY_IDS[new Date().getDay()];
const todayDateStr = () => new Date().toISOString().slice(0, 10);

const STATUS_LABEL: Record<DriverRow["status"], string> = {
  disponible: "Disponible",
  en_course: "En course",
  hors_service: "Hors service",
};

const STATUS_DOT: Record<DriverRow["status"], string> = {
  disponible: "bg-green-500",
  en_course: "bg-accent",
  hors_service: "bg-line",
};

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function timeOf(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export default function AdminOverviewPage() {
  const supabase = createClient();
  const [stats, setStats] = useState<Stats | null>(null);
  const [pending, setPending] = useState<PendingItem[]>([]);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [week, setWeek] = useState<{ label: string; value: number }[]>([]);
  const [live, setLive] = useState<LiveCourse[]>([]);

  const load = useCallback(async () => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);
    const [weekOrders, liveOrders] = await Promise.all([
      supabase.from("orders").select("price_estimate, amount_due, pickup_address, dropoff_address, delai, status, payment_mode, billing_status, source, created_at").gte("created_at", weekStart.toISOString()).neq("status", "annulee"),
      supabase.from("orders").select("id, tracking_code, pickup_address, dropoff_address, status, driver_id, price_estimate, amount_due, delai, scheduled_at, created_at").in("status", ["confirmee", "assigned", "en_cours", "picked_up"]).order("created_at", { ascending: false }).limit(8),
    ]);

    const [ordersToday, ordersEnCours, navettesPendingCount, ordersAwaitingCount, ordersAwaiting, navettesPending, driversData] = await Promise.all([
      supabase.from("orders").select("price_estimate, amount_due, pickup_address, dropoff_address, delai, status, payment_mode, billing_status, source").gte("created_at", startOfDay.toISOString()).neq("status", "annulee"),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "en_cours"),
      supabase
        .from("navettes")
        .select("id", { count: "exact", head: true })
        .eq("status", "active")
        .contains("days_of_week", [todayId()])
        .or(`driver_id.is.null,last_dispatch_date.is.null,last_dispatch_date.neq.${todayDateStr()}`),
      supabase.from("orders").select("id, payment_mode, billing_status, source").eq("status", "en_attente"),
      supabase
        .from("orders")
        .select("id, tracking_code, pickup_address, dropoff_address, created_at, user_id, payment_mode, billing_status, source")
        .eq("status", "en_attente")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("navettes")
        .select("id, name, pickup_address, dropoff_address, created_at")
        .eq("status", "active")
        .contains("days_of_week", [todayId()])
        .or(`driver_id.is.null,last_dispatch_date.is.null,last_dispatch_date.neq.${todayDateStr()}`)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase.from("drivers").select("id, name, phone, vehicle, status").order("name"),
    ]);

    // CA du jour : pros à 30 jours et particuliers payés (règle dans lib/revenue.ts).
    const todayRows = (ordersToday.data ?? []).filter(isRevenueOrder);
    const caJour = todayRows.reduce((sum, o) => sum + (orderAmountTTC(o) ?? 0), 0);

    // Courses à accepter : seulement celles dont le paiement est passé ou facturable (règle dans lib/revenue.ts).
    const awaitingPayable = (ordersAwaitingCount.data ?? []).filter(isRevenueOrder).length;
    const orderRows = (ordersAwaiting.data ?? []).filter(isRevenueOrder).slice(0, 5);
    const userIds = [...new Set(orderRows.map((o) => o.user_id).filter(Boolean))];
    const [{ data: profileRows }, { data: clientRows }] = userIds.length
      ? await Promise.all([
          supabase.from("profiles").select("id, full_name").in("id", userIds),
          supabase.from("clients").select("id, company_name").in("id", userIds),
        ])
      : [{ data: [] as { id: string; full_name: string | null }[] }, { data: [] as { id: string; company_name: string | null }[] }];
    const companyById = new Map((clientRows ?? []).map((c) => [c.id, c.company_name]));
    const profileById = new Map<string, { id: string; full_name: string | null; company: string | null }>(
      (profileRows ?? []).map((p: { id: string; full_name: string | null }) => [p.id, { ...p, company: companyById.get(p.id) || null }])
    );

    const pendingOrders: PendingItem[] = orderRows.map((o) => {
      const profile = o.user_id ? profileById.get(o.user_id) : null;
      return {
        key: `order-${o.id}`,
        id: o.id,
        type: "commande",
        label: o.tracking_code ?? o.id.slice(0, 8),
        clientName: profile?.company || profile?.full_name || "Client particulier",
        pickup: o.pickup_address,
        dropoff: o.dropoff_address,
        createdAt: o.created_at,
      };
    });

    const pendingNavettes: PendingItem[] = (navettesPending.data ?? []).map((n) => ({
      key: `navette-${n.id}`,
      id: n.id,
      type: "navette",
      label: n.name,
      clientName: "Navette récurrente",
      pickup: n.pickup_address,
      dropoff: n.dropoff_address,
      createdAt: n.created_at,
    }));

    const driverRows = driversData.data ?? [];

    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      return d;
    });
    setWeek(
      days.map((d) => {
        const key = d.toDateString();
        const value = (weekOrders.data ?? [])
          .filter(isRevenueOrder)
          .filter((o) => new Date(o.created_at).toDateString() === key)
          .reduce((sum, o) => sum + (orderAmountTTC(o) ?? 0), 0);
        const isToday = key === new Date().toDateString();
        return { label: isToday ? "Auj." : new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(d).replace(".", ""), value };
      })
    );
    const driverNameById = new Map<string, string>();
    for (const d of driverRows as { id: string; name: string }[]) driverNameById.set(d.id, d.name);
    setLive(
      (liveOrders.data ?? []).map((o) => ({
        id: o.id,
        code: o.tracking_code ?? o.id.slice(0, 8),
        time: timeOf(o.scheduled_at ?? o.created_at),
        pickup: o.pickup_address,
        dropoff: o.dropoff_address,
        driver: o.driver_id ? driverNameById.get(o.driver_id) ?? "Assigné" : null,
        status: o.status,
        amount: orderAmountTTC(o) ?? 0,
      }))
    );

    setStats({
      caJour,
      ordersFactureesJour: todayRows.length,
      coursesEnCours: ordersEnCours.count ?? 0,
      chauffeursDispo: driverRows.filter((d) => d.status === "disponible").length,
      chauffeursEnCourse: driverRows.filter((d) => d.status === "en_course").length,
      navettesNonDispatchees: navettesPendingCount.count ?? pendingNavettes.length,
      awaitingAcceptance: awaitingPayable,
    });
    setPending(pendingOrders);
    setDrivers(driverRows as DriverRow[]);
    setLastRefresh(new Date());
  }, [supabase]);

  useEffect(() => {
    load();

    const channel = supabase
      .channel("admin-driver-status-dashboard")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "drivers" },
        (payload) => {
          setDrivers((prev) =>
            prev.map((d) =>
              d.id === (payload.new as any).id ? { ...d, status: (payload.new as any).status } : d
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [load, supabase]);

  const totalADispatcher = (stats?.awaitingAcceptance ?? 0) + (stats?.navettesNonDispatchees ?? 0);
  const driversOnDuty = drivers.filter((d) => d.status !== "hors_service");

  const acceptOrder = async (id: string) => {
    await supabase.from("orders").update({ status: "confirmee" }).eq("id", id);
    load();
  };

  return (
    <AdminPage
      eyebrow={<>Tableau de bord · {TODAY_LABEL}</>}
      title={<>Vue d&apos;ensemble</>}
      actions={
        <>
          <button
            onClick={load}
            className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/15 hover:text-white"
          >
            <Clock size={15} />
            {lastRefresh ? `Actualisé à ${timeOf(lastRefresh.toISOString())}` : "Mise à jour en temps réel"}
          </button>
          <Link
            href="/admin/courses"
            className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-accent-dark hover:text-white"
          >
            <Plus size={15} />
            Nouvelle course
          </Link>
        </>
      }
    >

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          icon={Euro}
          label="CA du jour"
          value={stats ? `${stats.caJour.toFixed(2)} € TTC` : "…"}
          sub={stats ? `${htOf(stats.caJour).toFixed(2)} € HT · ${stats.ordersFactureesJour} commande${stats.ordersFactureesJour > 1 ? "s" : ""}` : undefined}
        />
        <StatCard
          icon={Truck}
          label="Courses en cours"
          value={stats ? String(stats.coursesEnCours) : "…"}
          sub={stats && stats.coursesEnCours === 0 ? "Flotte inactive actuellement" : "En circulation"}
        />
        <StatCard
          icon={Users}
          label="Chauffeurs disponibles"
          value={stats ? String(stats.chauffeursDispo) : "…"}
          sub={stats ? `${stats.chauffeursDispo + stats.chauffeursEnCourse} chauffeur${stats.chauffeursDispo + stats.chauffeursEnCourse > 1 ? "s" : ""} en ligne` : undefined}
        />
        <StatCard
          icon={Package}
          label="À traiter"
          value={stats ? String(totalADispatcher) : "…"}
          sub={totalADispatcher > 0 ? "Acceptation + dispatch navettes" : "Rien à traiter"}
          accent={totalADispatcher > 0}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-4">
          <WeekChart week={week} />
          <LiveTable live={live} />
        </div>
        <div className="flex flex-col gap-4">
          <AlertsCard awaiting={stats?.awaitingAcceptance ?? 0} navettes={stats?.navettesNonDispatchees ?? 0} />
          <DriversCard drivers={driversOnDuty} />
        </div>
      </div>
    </AdminPage>
  );
}

const eur = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;

function Card({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white">
      <header className="flex items-center justify-between gap-3 px-5 pt-4">
        <h2 className="text-[15px] font-extrabold tracking-tight text-ink">{title}</h2>
        {aside}
      </header>
      <div className="p-5 pt-3">{children}</div>
    </section>
  );
}

function WeekChart({ week }: { week: { label: string; value: number }[] }) {
  const max = Math.max(1, ...week.map((w) => w.value));
  const total = week.reduce((s, w) => s + w.value, 0);
  return (
    <Card title="Évolution du chiffre d'affaires" aside={<span className="text-[11px] font-semibold text-label">7 derniers jours</span>}>
      <p className="-mt-2 mb-4 text-[11.5px] text-label">{eur(total)} TTC sur les 7 derniers jours</p>
      <div className="flex h-44 items-end gap-3">
        {week.map((w, i) => {
          const today = i === week.length - 1;
          return (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="font-mono text-[10px] font-semibold text-label">{eur(Math.round(w.value))}</span>
              <div className={`w-full rounded-t-md ${today ? "bg-accent" : "bg-line/70"}`} style={{ height: `${Math.max(4, (w.value / max) * 100)}%` }} />
              <span className={`text-[11px] font-semibold capitalize ${today ? "text-accent" : "text-muted"}`}>{w.label}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

const LIVE_BADGE: Record<string, { label: string; cls: string }> = {
  en_cours: { label: "En course", cls: "bg-blue-50 text-blue-700" },
  picked_up: { label: "En course", cls: "bg-blue-50 text-blue-700" },
  assigned: { label: "Assignée", cls: "bg-green-50 text-green-700" },
  confirmee: { label: "À assigner", cls: "bg-amber-50 text-amber-700" },
};

function LiveTable({ live }: { live: LiveCourse[] }) {
  return (
    <Card title="Courses en cours" aside={<Link href="/admin/dispatch" className="text-[12px] font-bold text-accent hover:underline">Dispatch →</Link>}>
      {live.length === 0 ? (
        <p className="py-6 text-center text-[13px] text-label">Aucune course en cours.</p>
      ) : (
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead>
              <tr className="font-mono text-[10px] tracking-[0.1em] text-label uppercase">
                <th className="px-5 py-2 font-semibold">Course</th>
                <th className="py-2 font-semibold">Trajet</th>
                <th className="py-2 font-semibold">Chauffeur</th>
                <th className="py-2 font-semibold">Statut</th>
                <th className="px-5 py-2 text-right font-semibold">Montant</th>
              </tr>
            </thead>
            <tbody>
              {live.map((c) => {
                const badge = LIVE_BADGE[c.status] ?? { label: c.status, cls: "bg-paper text-muted" };
                return (
                  <tr key={c.id} className="border-t border-line">
                    <td className="px-5 py-3 align-top">
                      <div className="font-mono text-[11px] font-bold text-ink">#{c.code}</div>
                      <div className="font-mono text-[11px] text-label">{c.time}</div>
                    </td>
                    <td className="max-w-[240px] py-3 align-top">
                      <div className="truncate font-bold text-ink">{c.pickup}</div>
                      <div className="truncate text-[11.5px] text-label">→ {c.dropoff}</div>
                    </td>
                    <td className="py-3 align-top font-semibold text-ink">{c.driver ?? <span className="text-label">Non assigné</span>}</td>
                    <td className="py-3 align-top"><span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}>{badge.label}</span></td>
                    <td className="px-5 py-3 text-right align-top font-mono font-bold text-ink">{eur(c.amount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function AlertsCard({ awaiting, navettes }: { awaiting: number; navettes: number }) {
  const items = [
    awaiting > 0 && { key: "a", title: `${awaiting} course${awaiting > 1 ? "s" : ""} à accepter`, text: "Paiement validé, en attente de ta confirmation.", cta: "Assigner maintenant", href: "/admin/courses", primary: true },
    navettes > 0 && { key: "n", title: `${navettes} navette${navettes > 1 ? "s" : ""} à dispatcher`, text: "Navettes récurrentes du jour sans chauffeur.", cta: "Ouvrir le dispatch", href: "/admin/dispatch", primary: false },
  ].filter(Boolean) as { key: string; title: string; text: string; cta: string; href: string; primary: boolean }[];
  return (
    <Card title="Alertes à traiter" aside={<span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">{items.length}</span>}>
      {items.length === 0 ? (
        <p className="py-4 text-center text-[13px] text-label">Rien à traiter pour le moment.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((it) => (
            <div key={it.key} className="rounded-xl border border-line bg-paper p-3.5">
              <div className="text-[13px] font-bold text-ink">{it.title}</div>
              <p className="mt-1 text-[12px] leading-snug text-muted">{it.text}</p>
              <Link href={it.href} className={`mt-3 inline-block rounded-lg px-3 py-1.5 text-[12px] font-bold ${it.primary ? "bg-accent text-white hover:bg-accent-dark" : "border border-line bg-white text-ink hover:bg-paper"}`}>
                {it.cta}
              </Link>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function DriversCard({ drivers }: { drivers: DriverRow[] }) {
  const dispo = drivers.filter((d) => d.status === "disponible").length;
  return (
    <Card title="Chauffeurs en ligne" aside={<Link href="/admin/chauffeurs" className="text-[12px] font-bold text-accent hover:underline">Tous</Link>}>
      <p className="-mt-2 mb-3 text-[11.5px] text-label">{dispo} disponible{dispo > 1 ? "s" : ""} pour dispatch immédiat</p>
      {drivers.length === 0 ? (
        <p className="py-4 text-center text-[13px] text-label">Aucun chauffeur en ligne.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {drivers.slice(0, 6).map((d) => (
            <li key={d.id} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper text-[11px] font-bold text-muted">{initialsOf(d.name)}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-bold text-ink">{d.name}</div>
                <div className="truncate text-[11.5px] text-label">{d.vehicle ?? "—"}</div>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${d.status === "disponible" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700"}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[d.status]}`} />
                {STATUS_LABEL[d.status]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div className={`rounded-2xl border p-3.5 sm:p-5 ${accent ? "border-accent/30 bg-accent/[0.04]" : "border-line bg-white"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className={`min-w-0 font-mono text-[10px] leading-tight sm:text-[11px] font-semibold tracking-[0.03em] uppercase ${accent ? "text-accent" : "text-label"}`}>{label}</div>
        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full sm:h-8 sm:w-8 ${accent ? "bg-accent/10 text-accent" : "bg-paper text-muted"}`}>
          <Icon size={15} strokeWidth={2.25} />
        </div>
      </div>
      <div className={`mt-2 font-mono text-[22px] sm:text-[28px] font-bold leading-none tracking-[-0.02em] tabular-nums ${accent ? "text-accent" : "text-ink"}`}>
        {value}
      </div>
      {sub && (
        <div className="mt-2 flex items-start gap-1.5 text-[11px] font-medium leading-snug text-muted sm:text-[12px]">
          {accent ? <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> : <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-line" />}
          {sub}
        </div>
      )}
    </div>
  );
}
