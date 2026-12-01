"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ADMIN_VISIBLE_ORDERS } from "@/lib/admin-order-filter";
import { natureLabel } from "@/lib/order-nature";
import { htOf, orderAmountTTC } from "@/lib/price-display";
import { AdminPage } from "@/components/dashboard/ui";
import { useQueryParam } from "@/lib/use-query-state";
import { formatScheduled, isScheduledAfterToday, orderScheduledAt } from "@/lib/order-schedule";
import { AnomalyBadge, AnomalyList, useMissionAnomalies } from "@/components/admin/mission-anomalies";
import { ArrowRight, Clock, Plus, Search, Send, Truck, Users, X, Zap } from "lucide-react";

type Course = {
  key: string;
  id: string;
  type: "commande" | "navette";
  label: string;
  clientId: string | null;
  clientName: string;
  pickup: string;
  dropoff: string;
  status: string;
  price: number | null;
  createdAt: string;
  // Enlèvement programmé un autre jour (null = dès que possible)
  scheduledAt?: string | null;
  driverId: string | null;
  // Navette active dont le planning (days_of_week) ne couvre pas aujourd'hui
  offPlan?: boolean;
  stops: { address: string; contact_name?: string; contact_phone?: string }[] | null;
  point_progress?: Record<string, any> | null;
  delai?: string | null;
  format?: string | null;
  nature?: string | null;
  natureDetail?: string | null;
  contactName?: string | null;
  contactPhone?: string | null;
  driverAcceptedAt?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  deliveryRecipient?: string | null;
  deliveryDepartment?: string | null;
  deliveryComment?: string | null;
  deliveryPhotoUrl?: string | null;
  clientType?: string | null;
  billingStatus?: string | null;
  source?: string | null;
  updateDriver: (driverId: string | null) => Promise<void>;
  updateStatus?: (status: string) => Promise<void>;
  updateTime?: (field: 'picked_up_at' | 'delivered_at', timeStr: string) => Promise<void>;
};

type Driver = {
  id: string;
  name: string;
  phone: string | null;
  vehicle: string | null;
  status: "disponible" | "en_course" | "hors_service";
  auth_id: string | null;
};

const ORDER_STATUSES = [
  "en_attente", "assigned", "driver_accepted", "confirmee",
  "en_cours", "picked_up", "livree", "annulee",
];

const formatTime = (iso: string | null | undefined) => {
  if (!iso) return "";
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
};


const STATUS_DISPLAY: Record<string, string> = {
  en_attente: "En attente",
  assigned: "Assignée",
  driver_accepted: "Acceptée chauffeur",
  confirmee: "Confirmée",
  in_progress: "En cours",
  en_cours: "En cours",
  picked_up: "Enlevée",
  delivered: "Livrée",
  livree: "Livrée",
  cancelled: "Annulée",
  annulee: "Annulée",
  pending: "En attente",
  active: "Active",
};

// Correspond aux ids stockés dans navettes.days_of_week (cf. app/dashboard/navettes/page.tsx).
const WEEKDAY_IDS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const todayId = () => WEEKDAY_IDS[new Date().getDay()];
const todayDateStr = () => new Date().toISOString().slice(0, 10);

const STATUS_LABEL: Record<Driver["status"], string> = {
  disponible: "Disponible",
  en_course: "En course",
  hors_service: "Hors service",
};

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

export default function AdminCoursesPage() {
  return (
    <Suspense fallback={null}>
      <AdminCoursesPageInner />
    </Suspense>
  );
}

function AdminCoursesPageInner() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const clientFilter = searchParams.get("client");
  const clientFilterName = searchParams.get("name");
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [unplanned, setUnplanned] = useState<Course[]>([]);
  const [filter, setFilter] = useQueryParam("filter", "to_dispatch");
  const [search, setSearch] = useQueryParam("q", "");
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [selection, setSelection] = useState<Record<string, string>>({});
  const [sending, setSending] = useState<string | null>(null);
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);
  const anomalies = useMissionAnomalies(supabase, "dispatch-anomalies");

  const load = useCallback(async () => {
    const [{ data: driversData }, { data: orders }, { data: navettes }] = await Promise.all([
      supabase.from("drivers").select("id, name, phone, vehicle, status, auth_id").order("name"),
      supabase
        .from("orders")
        .select("id, pickup_address, dropoff_address, status, driver_id, tracking_code, price_estimate, amount_due, created_at, user_id, stops, point_progress, delai, format, nature, nature_detail, contact_name, contact_phone, driver_accepted_at, picked_up_at, delivered_at, delivery_recipient, delivery_department, delivery_comment, delivery_photo_url, client_type, source, billing_status, scheduled_at, notes")
        .or(ADMIN_VISIBLE_ORDERS)
        .neq("status", "annulee")
        .order("created_at", { ascending: false }),
      supabase
        .from("navettes")
        .select("id, name, pickup_address, dropoff_address, status, driver_id, last_dispatch_date, days_of_week, created_at, user_id, stops, point_progress, estimated_price, picked_up_at, delivered_at, delivery_recipient, delivery_department, delivery_comment, delivery_photo_url")
        .eq("status", "active"),
    ]);

    setDrivers((driversData ?? []) as Driver[]);

    const orderRows = orders ?? [];
    const navetteRows = navettes ?? [];
    const userIds = [...new Set([
      ...orderRows.map((o) => o.user_id),
      ...navetteRows.map((n) => n.user_id)
    ].filter(Boolean))];
    const { data: profiles } = userIds.length
      ? await supabase.from("profiles").select("id, full_name").in("id", userIds)
      : { data: [] as { id: string; full_name: string | null }[] };
    const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));

    const driverById = new Map((driversData ?? []).map((d: Driver) => [d.id, d]));
    const driverByAuthId = new Map((driversData ?? []).filter((d: Driver) => d.auth_id).map((d: Driver) => [d.auth_id!, d]));

    const orderCourses: Course[] = orderRows.map((o) => ({
      key: `order-${o.id}`,
      id: o.id,
      type: "commande",
      label: o.tracking_code ?? o.id.slice(0, 8),
      clientId: o.user_id,
      clientName: (o.user_id && profileById.get(o.user_id)?.full_name) || o.contact_name || "Client particulier",
      pickup: o.pickup_address,
      dropoff: o.dropoff_address,
      status: o.status,
      price: orderAmountTTC(o),
      createdAt: o.created_at,
      scheduledAt: orderScheduledAt(o),
      driverId: o.driver_id,
      stops: Array.isArray(o.stops) ? o.stops : null,
      point_progress: o.point_progress,
      delai: o.delai,
      format: o.format,
      nature: o.nature,
      natureDetail: o.nature_detail,
      contactName: o.contact_name,
      contactPhone: o.contact_phone,
      driverAcceptedAt: o.driver_accepted_at,
      pickedUpAt: o.picked_up_at,
      deliveredAt: o.delivered_at,
      deliveryRecipient: o.delivery_recipient,
      deliveryDepartment: o.delivery_department,
      deliveryComment: o.delivery_comment,
      deliveryPhotoUrl: o.delivery_photo_url,
      clientType: o.client_type,
      billingStatus: o.billing_status,
      source: o.source,
      updateDriver: async (driverId) => {
        const driver = driverId ? driverById.get(driverId) : null;
        const authId = driver?.auth_id ?? driverId;
        if (driver && !(driver as Driver).auth_id) {
          alert(`${(driver as Driver).name} n'a pas de compte dans l'app chauffeur : il ne verrait jamais cette course.`);
          return;
        }
        const { error } = await supabase
          .from("orders")
          .update({ driver_id: authId, status: driverId ? "assigned" : "en_attente", assigned_at: driverId ? new Date().toISOString() : null })
          .eq("id", o.id);
        if (error) alert("Erreur lors de l'attribution : " + error.message);
        load();
      },
      updateStatus: async (status) => {
        const patch: any = { status };
        if (status === "delivered" || status === "livree") {
          patch.delivered_at = new Date().toISOString();
        } else if (status === "picked_up") {
          patch.picked_up_at = new Date().toISOString();
        }
        const { error } = await supabase.from("orders").update(patch).eq("id", o.id);
        if (error) alert("Erreur lors du changement de statut : " + error.message);
        load();
      },
      updateTime: async (field, timeStr) => {
        const [hours, minutes] = timeStr.split(':');
        const date = new Date(o.created_at); // use order creation date as base
        date.setHours(parseInt(hours, 10));
        date.setMinutes(parseInt(minutes, 10));
        const { error } = await supabase.from("orders").update({ [field]: date.toISOString() }).eq("id", o.id);
        if (error) alert("Erreur lors de la mise à jour de l'heure : " + error.message);
        load();
      },
    }));

    // Une navette récurrente n'est considérée "dispatchée" que pour le jour où
    // son chauffeur a été confirmé (last_dispatch_date) : à la prochaine
    // occurrence programmée, elle redevient "à dispatcher" même si driver_id
    // est resté renseigné depuis la dernière fois.
    const today = todayDateStr();
    const todayStr = new Date().toDateString();
    const navetteCourses: Course[] = (navettes ?? []).map((n) => {
      const confirmedToday = n.driver_id && n.last_dispatch_date === today;
      const lastCompletedAt = n.point_progress?.last_completed_at;
      const completedToday = lastCompletedAt && new Date(lastCompletedAt).toDateString() === todayStr;
      const scheduledToday = Array.isArray(n.days_of_week) && n.days_of_week.includes(todayId());

      return {
        key: `navette-${n.id}`,
        offPlan: !scheduledToday,
        id: n.id,
        type: "navette",
        label: n.name,
        clientId: n.user_id,
        clientName: (n.user_id && profileById.get(n.user_id)?.full_name) || "Navette récurrente",
        pickup: n.pickup_address,
        dropoff: n.dropoff_address,
        status: completedToday ? "livree" : n.status,
        price: n.estimated_price != null && n.estimated_price !== "" ? Number(n.estimated_price) : null,
        createdAt: n.created_at,
        driverAcceptedAt: null,
        driverId: confirmedToday ? n.driver_id : null,
        stops: Array.isArray(n.stops) ? n.stops : null,
        point_progress: n.point_progress,
        pickedUpAt: n.picked_up_at ?? n.point_progress?.['0']?.pickedUpAt,
        deliveredAt: n.delivered_at ?? n.point_progress?.last_completed_at,
        deliveryRecipient: n.delivery_recipient,
        deliveryDepartment: n.delivery_department,
        deliveryComment: n.delivery_comment,
        deliveryPhotoUrl: n.delivery_photo_url,
        clientType: 'entreprise',
        updateDriver: async (driverId) => {
          const driver = driverId ? driverById.get(driverId) : null;
          const authId = driver?.auth_id ?? driverId;
          if (driver && !(driver as Driver).auth_id) {
            alert(`${(driver as Driver).name} n'a pas de compte dans l'app chauffeur : il ne verrait jamais cette navette.`);
            return;
          }
          const patch: any = { driver_id: authId, last_dispatch_date: driverId ? today : null };
          if (driverId && n.point_progress?.last_completed_at) {
            Object.assign(patch, {
              point_progress: {},
              picked_up_at: null,
              delivered_at: null,
              delivery_recipient: null,
              delivery_department: null,
              delivery_comment: null,
              delivery_photo_url: null,
            });
          }
          if (driverId) {
            const dateCode = today.replace(/-/g, "");
            const { count } = await supabase
              .from("navettes")
              .select("id", { count: "exact", head: true })
              .eq("last_dispatch_date", today);
            patch.tracking_code = `NAV-${dateCode}-${String((count ?? 0) + 1).padStart(3, "0")}`;
          }
          const { error } = await supabase.from("navettes").update(patch).eq("id", n.id);
          if (error) alert("Erreur lors de l'attribution de la navette : " + error.message);
          load();
        },
      };
    });

    // Une navette hors planning n'entre dans les listes/compteurs habituels qu'une fois
    // dispatchée aujourd'hui ; sinon elle reste dans le filtre dédié "Hors planning".
    const isUnplanned = (c: Course) => c.offPlan && !c.driverId;
    setCourses([...orderCourses, ...navetteCourses.filter((c) => !isUnplanned(c))]);
    setUnplanned(navetteCourses.filter(isUnplanned));
    setLastRefresh(new Date());
  }, [supabase]);

  useEffect(() => {
    load();

    // Subscribe to real-time driver status changes
    const channel = supabase
      .channel("admin-driver-status")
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

  // Course programmée pour un jour suivant et pas encore enlevée : rangée dans « À venir »,
  // hors des listes du jour.
  const isUpcoming = (c: Course) =>
    !c.pickedUpAt && !["livree", "delivered", "annulee", "cancelled"].includes(c.status) && isScheduledAfterToday(c.scheduledAt);
  const upcomingCount = courses.filter(isUpcoming).length;
  const pendingCount = courses.filter((c) => c.status === "en_attente" || c.status === "pending").length;
  const toDispatchCount = courses.filter((c) => !isUpcoming(c) && c.status !== "en_attente" && c.status !== "pending" && c.status !== "livree" && c.status !== "delivered" && c.status !== "annulee" && c.status !== "cancelled" && !c.driverId).length;
  const inProgressCount = courses.filter((c) => !isUpcoming(c) && c.status !== "en_attente" && c.status !== "pending" && c.status !== "livree" && c.status !== "delivered" && c.status !== "annulee" && c.status !== "cancelled" && c.driverId).length;
  const finishedCount = courses.filter((c) => c.status === "livree" || c.status === "delivered" || c.status === "annulee" || c.status === "cancelled").length;
  const dispatchedCount = inProgressCount;
  const dispatchRate = courses.length ? Math.round((dispatchedCount / (toDispatchCount + dispatchedCount || 1)) * 100) : 0;
  const driversDispo = drivers.filter((d) => d.status === "disponible");
  const driversOnDuty = drivers.filter((d) => d.status !== "hors_service");

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (filter === "unplanned" ? unplanned : courses).filter((c) => {
      if (clientFilter && c.clientId !== clientFilter) return false;

      const isPending = c.status === "en_attente" || c.status === "pending";
      const isFinished = c.status === "livree" || c.status === "delivered" || c.status === "annulee" || c.status === "cancelled";
      const isOperational = !isPending && !isFinished;
      const needsDriver = isOperational && !c.driverId;
      const onDriverApp = isOperational && !!c.driverId;
      const upcoming = isUpcoming(c);

      if (filter === "upcoming" && !upcoming) return false;
      if (filter === "to_accept" && !isPending) return false;
      if (filter === "to_dispatch" && (!needsDriver || upcoming)) return false;
      if (filter === "in_progress" && (!onDriverApp || upcoming)) return false;
      if (filter === "finished" && !isFinished) return false;

      if (!q) return true;
      return (
        c.label.toLowerCase().includes(q) ||
        c.clientName.toLowerCase().includes(q) ||
        c.pickup.toLowerCase().includes(q) ||
        c.dropoff.toLowerCase().includes(q)
      );
    });
  }, [courses, unplanned, filter, search, clientFilter]);

  const activeCountOf = (d: Driver) =>
    courses.filter((c) => (c.driverId === d.id || c.driverId === d.auth_id) && !["livree", "delivered", "annulee", "cancelled"].includes(c.status)).length;
  // Chauffeur recommandé : le premier disponible sans course en cours.
  const recommendedDriver = () => drivers.find((d) => d.status === "disponible" && activeCountOf(d) === 0) ?? null;
  const timeKey = (c: Course) => new Date(c.scheduledAt ?? c.createdAt).getTime();
  const sortedVisible = filter === "to_dispatch" ? [...visible].sort((a, b) => timeKey(a) - timeKey(b)) : visible;
  const liveCourses = courses.filter((c) => !isUpcoming(c) && !["en_attente", "pending", "livree", "delivered", "annulee", "cancelled"].includes(c.status) && !!c.driverId).slice(0, 5);
  const firstPending = courses.find((c) => !c.driverId && c.status !== "livree" && c.status !== "annulee" && c.status !== "en_attente" && c.status !== "pending") ?? null;

  const quickAssign = (driverId: string) => {
    if (!firstPending) return;
    firstPending.updateDriver(driverId);
  };

  const sendToDriver = async (c: Course) => {
    const driverId = selection[c.key] ?? recommendedDriver()?.id;
    if (!driverId) return;
    setSending(c.key);
    await c.updateDriver(driverId);
    setSelection((prev) => {
      const next = { ...prev };
      delete next[c.key];
      return next;
    });
    setSending(null);
  };

  const removeFromDriver = async (c: Course) => {
    setSending(c.key);
    await c.updateDriver(null);
    setSending(null);
  };

  return (
    <AdminPage
      eyebrow={<>Courses &amp; dispatch · Attribution en direct</>}
      title={<>Courses &amp; dispatch</>}
      actions={
        <>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/15 hover:text-white"
        >
          <Clock size={15} />
          {lastRefresh ? `Actualisé à ${new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(lastRefresh)}` : "Mise à jour en temps réel"}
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


      {clientFilter && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
          <span className="text-[13px] font-semibold text-ink">
            Filtré sur le client <span className="text-accent">{clientFilterName || clientFilter}</span>, {visible.length} course{visible.length > 1 ? "s" : ""}
          </span>
          <Link href="/admin/courses" className="rounded-lg border border-line px-3 py-1.5 text-[12.5px] font-bold text-muted transition-colors hover:text-ink">
            Voir toutes les courses
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={Clock} label="En attente" value={String(pendingCount)} sub={pendingCount > 0 ? "Priorité haute requise" : "Tout est dispatché"} accent={pendingCount > 0} />
        <StatCard icon={Users} label="Chauffeurs dispo" value={String(driversDispo.length)} sub={driversDispo[0]?.name} />
        <StatCard icon={Zap} label="Taux d'attribution" value={`${dispatchRate}%`} sub={`${dispatchedCount}/${courses.length || 0} dispatchées`} />
        <StatCard icon={Truck} label="Courses & navettes" value={String(courses.length)} sub="Créneau en cours" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
            {([
              ["to_dispatch", "À dispatcher", toDispatchCount],
              ["in_progress", "En cours", inProgressCount],
              ["upcoming", "À venir", upcomingCount],
              ["finished", "Terminées", finishedCount],
              ["unplanned", "Hors planning", unplanned.length],
            ] as const).filter(([key, , count]) => key !== "unplanned" || count > 0 || filter === key).map(([key, label, count]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                filter === key ? "bg-accent text-white" : "border border-line bg-white text-muted hover:text-ink"
              }`}
            >
              {label}
              <span className={`rounded-full px-1.5 py-0.5 text-[11px] ${filter === key ? "bg-white/20" : "bg-paper"}`}>{count}</span>
            </button>
          ))}
        </div>
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-label" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher code, adresse, client…"
            className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-4 text-[13px] font-medium text-ink placeholder:text-label sm:w-[260px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] [&>*]:min-w-0">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[17px] font-extrabold tracking-tight text-ink">
              {filter === "to_dispatch" ? "File d'attribution prioritaire" : filter === "in_progress" ? "Courses en cours" : filter === "upcoming" ? "Courses à venir" : filter === "finished" ? "Courses terminées" : "Courses"}
            </h2>
            <span className="text-[11.5px] font-medium text-label">Triée par heure de prise en charge</span>
          </div>

          {visible.length === 0 && (
            <div className="rounded-2xl border border-line bg-white p-8 text-center text-[13px] font-medium text-muted">Aucune course dans ce filtre.</div>
          )}

          {sortedVisible.map((c) => {
            const rec = recommendedDriver();
            const chosenId = selection[c.key] ?? rec?.id ?? "";
            const assigned = c.driverId ? (drivers.find((d) => d.id === c.driverId) ?? drivers.find((d) => d.auth_id === c.driverId)) : null;
            const isClosed = ["livree", "delivered", "annulee", "cancelled"].includes(c.status);
            return (
              <div key={c.key} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-paper px-2 py-1 font-mono text-[11px] font-bold text-muted">#{c.type === "navette" ? "NAVETTE" : c.label}</span>

                      {c.type === "commande" && !c.billingStatus && c.status === "en_attente" && c.source !== "admin" && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-800">Paiement en attente</span>
                      )}
                      {c.type === "commande" && c.billingStatus === "echec" && (
                        <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold uppercase text-white">Paiement non réussi</span>
                      )}
                      {c.clientType && (
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${c.clientType === 'entreprise' ? "bg-blue-50 text-blue-700" : "bg-orange-50 text-orange-700"}`}>
                          {c.clientType === 'entreprise' ? 'PRO' : 'Particulier'}
                        </span>
                      )}
                      {c.source && (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                          {c.source === 'page_publique' ? 'Page publique' : c.source === 'admin' ? 'Admin' : c.source}
                        </span>
                      )}
                      {c.delai && c.type !== "navette" && (
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${c.delai === 'flash' ? 'bg-red-50 text-red-700' : c.delai === 'urgent' ? 'bg-orange-50 text-orange-700' : 'bg-slate-100 text-slate-700'}`}>
                          {c.delai === 'flash' ? 'Super 1h' : c.delai === 'urgent' ? 'Urgent 1h30' : c.delai === 'standard' ? 'Normal 3h' : c.delai}
                        </span>
                      )}
                      {c.scheduledAt && (
                        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-bold uppercase text-violet-800" title="Date d'enlèvement demandée par le client">
                          Prévue {formatScheduled(c.scheduledAt)}
                        </span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${c.driverId ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                        {c.driverId ? `Dispatchée${c.driverAcceptedAt ? ` à ${formatTime(c.driverAcceptedAt)}` : ""}` : "À dispatcher"}
                      </span>
                      {c.offPlan && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-600" title="Le planning de cette navette ne couvre pas aujourd'hui">
                          Hors planning
                        </span>
                      )}
                      <AnomalyBadge items={anomalies.forMission(c.id)} />
                  </div>
                  <div className="text-right">
                    {c.price !== null && (
                      <div className="font-mono text-[18px] font-bold leading-none tracking-tight text-ink">{c.price.toFixed(2)} € TTC</div>
                    )}
                    <div className="mt-1 font-mono text-[11px] text-label">
                      {c.price !== null ? `${htOf(c.price).toFixed(2)} € HT · ` : ""}
                      {new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(c.createdAt))}
                    </div>
                  </div>
                </div>

                    <AnomalyList items={anomalies.forMission(c.id)} onResolve={anomalies.resolve} />

                <div className="grid gap-5 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] font-semibold tracking-[0.12em] text-label uppercase">Client</div>
                    <div className="mt-1 text-[14px] font-bold text-ink">{c.clientName}</div>
                    {c.contactName && <div className="mt-0.5 text-[12px] text-muted">Contact : {c.contactName} {c.contactPhone}</div>}
                    {/* Informations supplémentaires compactes si existantes */}
                    {(c.format || c.price || c.contactName || c.driverId) && (
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-muted">
                        {c.driverId && (
                          <div className="flex items-center gap-1.5 rounded bg-green-50/50 px-1.5 py-0.5 font-bold text-green-700">
                            <Truck size={10} />
                            {(drivers.find((d) => d.id === c.driverId) ?? drivers.find((d) => d.auth_id === c.driverId))?.name ?? "chauffeur"}
                          </div>
                        )}
                        {c.nature && <div><span className="font-bold text-label uppercase">Envoi:</span> {natureLabel(c.nature, c.natureDetail)}</div>}
                        {c.format && <div><span className="font-bold text-label uppercase">Format:</span> {c.format}</div>}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] font-semibold tracking-[0.12em] text-label uppercase">Itinéraire</div>
                    <div className="mt-1">
                    <div className="mt-1 flex items-center gap-1.5 text-[12.5px] text-muted">
                      {c.pickedUpAt || c.status === "livree" || c.status === "delivered" ? (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-green-500 text-[11px] text-white font-bold">✓</span>
                      ) : (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />
                      )}
                      <span>
                        {c.pickup}
                        {c.pickedUpAt && (
                          <span className="ml-1.5 inline-flex items-center gap-1 rounded bg-green-100 px-2 py-1 text-[11px] font-bold text-green-700 uppercase">
                            Enlevé le {new Intl.DateTimeFormat("fr-FR", { day: '2-digit', month: '2-digit' }).format(new Date(c.pickedUpAt))} à
                            <input
                              type="time"
                              className="bg-transparent font-bold text-green-700 outline-none w-[55px]"
                              value={new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(c.pickedUpAt))}
                              onChange={(e) => c.updateTime?.('picked_up_at', e.target.value)}
                            />
                          </span>
                        )}
                      </span>
                    </div>
                    {/* Détails d'enlèvement (Navettes) */}
                    {(c.point_progress?.['0']?.pickupRecipient || c.point_progress?.['0']?.pickupDescription || c.point_progress?.['0']?.photoUrl) && (
                      <div className="ml-5 mt-1 text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        {c.point_progress['0'].pickupRecipient && <p>Remis par: <strong className="text-slate-700">{c.point_progress['0'].pickupRecipient}</strong></p>}
                        {c.point_progress['0'].pickupDescription && <p>Récupéré: <strong className="text-slate-700">{c.point_progress['0'].pickupDescription}</strong></p>}
                        {c.point_progress['0'].photoUrl && (
                          <a href={c.point_progress['0'].photoUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-blue-600 font-bold underline text-[11px]">📷 Photo</a>
                        )}
                      </div>
                    )}
                    {c.stops && c.stops.length > 0 && (
                      <div className="flex flex-col gap-0.5 ml-3.5 my-1">
                        {c.stops.map((stop, idx) => {
                          const address = typeof stop === 'string' ? stop : stop.address;
                          const isPickedUp = c.point_progress && c.point_progress[String(idx + 1)] && c.point_progress[String(idx + 1)].pickedUpAt;
                          const isDelivered = c.point_progress && c.point_progress[String(idx + 1)] && c.point_progress[String(idx + 1)].deliveredAt;
                          const isDone = isPickedUp || isDelivered;

                          return (
                            <div key={idx} className="flex flex-col gap-0.5 text-[12px] text-muted">
                              <div className="flex items-center gap-1.5">
                                {isDone ? (
                                  <span className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-blue-500 text-[7px] text-white font-bold">✓</span>
                                ) : (
                                  <span className="inline-flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-blue-500 text-[7px] font-bold text-white">{idx + 1}</span>
                                )}
                                <span className={isDelivered ? "line-through opacity-60" : ""}>
                                  {address}
                                </span>
                                {isPickedUp && (
                                  <span className="rounded bg-green-100 px-2 py-1 text-[11px] font-bold text-green-700 uppercase">Enlevé {typeof isPickedUp === "string" ? `le ${new Intl.DateTimeFormat("fr-FR", { day: '2-digit', month: '2-digit' }).format(new Date(isPickedUp))} à ${new Intl.DateTimeFormat("fr-FR", { hour: '2-digit', minute: '2-digit' }).format(new Date(isPickedUp))}` : ""}</span>
                                )}
                                {isDelivered && (
                                  <span className="rounded bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-500 uppercase">Livré {typeof isDelivered === "string" ? `le ${new Intl.DateTimeFormat("fr-FR", { day: '2-digit', month: '2-digit' }).format(new Date(isDelivered))} à ${new Intl.DateTimeFormat("fr-FR", { hour: '2-digit', minute: '2-digit' }).format(new Date(isDelivered))}` : ""}</span>
                                )}
                              </div>
                              {/* Détails d'enlèvement (Navettes - Etapes intermédiaires) */}
                              {(c.point_progress?.[String(idx + 1)]?.pickupRecipient || c.point_progress?.[String(idx + 1)]?.pickupDescription) && (
                                <div className="ml-5 mt-1 text-[11px] text-slate-500 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                                  {c.point_progress[String(idx + 1)].pickupRecipient && <p>Remis par: <strong className="text-slate-700">{c.point_progress[String(idx + 1)].pickupRecipient}</strong></p>}
                                  {c.point_progress[String(idx + 1)].pickupDescription && <p>Récupéré: <strong className="text-slate-700">{c.point_progress[String(idx + 1)].pickupDescription}</strong></p>}
                                  {c.point_progress[String(idx + 1)].photoUrl && (
                                    <a href={c.point_progress[String(idx + 1)].photoUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-blue-600 font-bold underline text-[11px]">📷 Photo</a>
                                  )}
                                </div>
                              )}
                              {/* Détails de livraison par étape */}
                              {(c.point_progress?.[String(idx + 1)]?.deliveryRecipient || c.point_progress?.[String(idx + 1)]?.deliveryDepartment || c.point_progress?.[String(idx + 1)]?.photoUrl) && (
                                <div className="ml-5 mt-1 text-[11px] text-emerald-700 bg-emerald-50 p-1.5 rounded-lg border border-emerald-100">
                                  {c.point_progress[String(idx + 1)].deliveryRecipient && <p>Déposé à: <strong>{c.point_progress[String(idx + 1)].deliveryRecipient}</strong></p>}
                                  {c.point_progress[String(idx + 1)].deliveryDepartment && <p>Lieu / Service: <strong>{c.point_progress[String(idx + 1)].deliveryDepartment}</strong></p>}
                                  {c.point_progress[String(idx + 1)].deliveryComment && <p className="italic">{c.point_progress[String(idx + 1)].deliveryComment}</p>}
                                  {c.point_progress[String(idx + 1)].photoUrl && !c.point_progress[String(idx + 1)].pickupRecipient && (
                                    <a href={c.point_progress[String(idx + 1)].photoUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-blue-600 font-bold underline text-[11px]">📷 Photo</a>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <div className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted">
                      {c.deliveredAt || c.status === "livree" || c.status === "delivered" ? (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-500 text-[11px] text-white font-bold">✓</span>
                      ) : (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                      )}
                      <span className={c.deliveredAt || c.status === "livree" || c.status === "delivered" ? "line-through opacity-60" : ""}>
                        {c.dropoff}
                      </span>
                      {c.deliveredAt && (
                        <span className="ml-1.5 inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-500 uppercase">
                          Livré le {new Intl.DateTimeFormat("fr-FR", { day: '2-digit', month: '2-digit' }).format(new Date(c.deliveredAt))} à
                          <input
                            type="time"
                            className="bg-transparent font-bold text-slate-500 outline-none w-[55px]"
                            value={new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(c.deliveredAt))}
                            onChange={(e) => c.updateTime?.('delivered_at', e.target.value)}
                          />
                        </span>
                      )}
                    </div>
                    {/* Détails de livraison (Courses standards) */}
                    {(c.deliveryRecipient || c.deliveryDepartment || c.deliveryComment || c.deliveryPhotoUrl) && (
                      <div className="ml-5 mt-1 text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        {(c.deliveryRecipient || c.deliveryDepartment) && (
                          <p>Remis à: <strong className="text-slate-700">{c.deliveryRecipient}</strong> {c.deliveryDepartment && <span> - Lieu: <strong className="text-slate-700">{c.deliveryDepartment}</strong></span>}</p>
                        )}
                        {c.deliveryComment && <p className="mt-0.5">Commentaire: <span className="italic">{c.deliveryComment}</span></p>}
                        {c.deliveryPhotoUrl && (
                          <a href={c.deliveryPhotoUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-blue-600 font-bold underline">
                            📷 Photo de livraison
                          </a>
                        )}
                      </div>
                    )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 rounded-xl bg-paper px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  {c.driverId ? (
                    <>
                      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-green-700">
                        <Truck size={14} />
                        {assigned?.name ?? "Chauffeur assigné"}
                        {c.driverAcceptedAt ? <span className="font-medium text-label">· accepté à {formatTime(c.driverAcceptedAt)}</span> : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {c.type === "commande" && (
                          <select
                            value={c.status}
                            onChange={(e) => c.updateStatus?.(e.target.value)}
                            className="rounded-lg border border-line bg-white px-2 py-1.5 text-[12px] font-bold text-ink outline-none focus:ring-2 focus:ring-ink"
                          >
                            {["assigned", "picked_up", "livree"].map((status) => (
                              <option key={status} value={status}>{STATUS_DISPLAY[status] ?? status}</option>
                            ))}
                          </select>
                        )}
                        {!isClosed && (
                          <button
                            onClick={() => removeFromDriver(c)}
                            disabled={sending === c.key}
                            className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-[12px] font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                          >
                            <X size={12} />
                            Retirer
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 text-[12px] text-muted">
                        <Zap size={14} className="text-accent" />
                        {rec ? (
                          <span>Recommandé : <strong className="text-ink">{rec.name}</strong>{rec.vehicle ? <span className="text-label"> ({rec.vehicle})</span> : null}</span>
                        ) : (
                          <span>Aucun chauffeur libre</span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={chosenId}
                          onChange={(e) => setSelection((prev) => ({ ...prev, [c.key]: e.target.value }))}
                          className="max-w-[210px] rounded-lg border border-line bg-white px-2.5 py-2 text-[12px] font-medium text-ink"
                        >
                          <option value="">Chauffeur…</option>
                          {drivers.map((d) => {
                            const activeCount = activeCountOf(d);
                            const busyText = activeCount > 0
                              ? ` - Occupé (${activeCount})`
                              : d.status === "hors_service" ? " - Hors ligne" : " - Dispo";
                            return (
                              <option key={d.id} value={d.id}>
                                {d.name}{busyText}
                              </option>
                            );
                          })}
                        </select>
                        <button
                          onClick={() => sendToDriver(c)}
                          disabled={!chosenId || sending === c.key}
                          className="flex items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-[12px] font-bold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Send size={13} />
                          Assigner &amp; confirmer
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {filter === "to_dispatch" && (
            <section className="rounded-2xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              <header className="flex items-center justify-between gap-3 px-5 pt-4">
                <h3 className="text-[15px] font-extrabold tracking-tight text-ink">
                  Actuellement en course <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">{inProgressCount} active{inProgressCount > 1 ? "s" : ""}</span>
                </h3>
                <button onClick={() => setFilter("in_progress")} className="text-[12px] font-bold text-accent hover:underline">Tout voir →</button>
              </header>
              <div className="overflow-x-auto p-5 pt-3">
                {liveCourses.length === 0 ? (
                  <p className="py-4 text-center text-[13px] text-label">Aucune course en cours.</p>
                ) : (
                  <table className="w-full min-w-[480px] text-left text-[13px]">
                    <thead>
                      <tr className="font-mono text-[10px] tracking-[0.1em] text-label uppercase">
                        <th className="py-2 font-semibold">Course</th>
                        <th className="py-2 font-semibold">Trajet</th>
                        <th className="py-2 font-semibold">Chauffeur</th>
                        <th className="py-2 font-semibold">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {liveCourses.map((c) => (
                        <tr key={c.key} className="border-t border-line">
                          <td className="py-2.5 font-mono text-[11.5px] font-bold text-ink">#{c.type === "navette" ? "NAV" : c.label}</td>
                          <td className="max-w-[260px] truncate py-2.5 font-semibold text-ink">{c.pickup} <span className="text-label">→ {c.dropoff}</span></td>
                          <td className="py-2.5 text-ink">{(drivers.find((d) => d.id === c.driverId) ?? drivers.find((d) => d.auth_id === c.driverId))?.name ?? "—"}</td>
                          <td className="py-2.5"><span className="inline-block rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">{STATUS_DISPLAY[c.status] ?? c.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Colonne latérale */}
        <div className="flex flex-col gap-4 min-w-0">
          <div className="flex flex-col rounded-2xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="flex flex-col gap-3 border-b border-line p-5">
              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-bold text-ink">Chauffeurs en service</h2>
                <p className="mt-0.5 truncate text-[12.5px] font-medium text-muted">Disponibilité du personnel.</p>
              </div>
              {(() => {
                const occupiedCount = driversOnDuty.filter(d => courses.some(c => (c.driverId === d.id || c.driverId === d.auth_id) && c.status !== "livree" && c.status !== "delivered" && c.status !== "annulee" && c.status !== "cancelled")).length;
                const dispoCount = driversOnDuty.length - occupiedCount;
                return (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-bold text-green-700">{dispoCount} dispo</span>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700">{occupiedCount} occupé{occupiedCount > 1 ? 's' : ''}</span>
                  </div>
                );
              })()}
            </div>

            <div className="flex flex-col divide-y divide-line">
              {driversOnDuty.length === 0 && (
                <div className="p-6 text-center text-[13px] font-medium text-muted">Aucun chauffeur en service.</div>
              )}
              {driversOnDuty.slice(0, 4).map((d) => (
                <div key={d.id} className="flex flex-col gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] font-bold text-white">
                      {initialsOf(d.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="truncate font-bold text-ink flex-1 min-w-0" title={d.name}>{d.name}</span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            courses.filter((c) => (c.driverId === d.id || c.driverId === d.auth_id) && c.status !== "livree" && c.status !== "delivered" && c.status !== "annulee" && c.status !== "cancelled").length > 0
                              ? "bg-amber-100 text-amber-800"
                              : d.status === "disponible" ? "bg-green-50 text-green-700" : d.status === "en_course" ? "bg-accent/10 text-accent" : "bg-paper text-muted"
                          }`}
                        >
                          {courses.filter((c) => (c.driverId === d.id || c.driverId === d.auth_id) && c.status !== "livree" && c.status !== "delivered" && c.status !== "annulee" && c.status !== "cancelled").length > 0
                            ? "Occupé"
                            : STATUS_LABEL[d.status]}
                        </span>
                      </div>
                      <div className="truncate text-[12px] text-muted">{d.vehicle || "Véhicule non renseigné"}</div>
                      {(() => {
                        const activeCoursesCount = courses.filter((c) => (c.driverId === d.id || c.driverId === d.auth_id) && c.status !== "livree" && c.status !== "delivered" && c.status !== "annulee" && c.status !== "cancelled").length;
                        if (activeCoursesCount > 0) {
                          return (
                            <div className="truncate text-[11.5px] font-semibold text-blue-700">
                              {activeCoursesCount} course{activeCoursesCount > 1 ? "s" : ""} sur son app
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  </div>
                  {d.status !== "hors_service" && firstPending && (
                    <button
                      onClick={() => quickAssign(d.id)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-ink px-3 py-2 text-[12px] font-bold text-white transition-colors hover:bg-ink/85"
                    >
                      Assigner direct à {firstPending.label}
                      <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="p-4">
              <a href="/admin/chauffeurs" className="flex w-full items-center justify-center rounded-xl bg-paper px-4 py-3 text-[13px] font-bold text-ink transition-colors hover:bg-line/60">
                Gérer l&apos;annuaire chauffeurs
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <h3 className="text-[13px] font-bold text-ink">Repères de dispatch</h3>
            <ul className="mt-3 flex flex-col gap-2.5 text-[12.5px] font-medium text-muted">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                Priorisez le chauffeur le plus proche du point de prise en charge.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                Vérifiez le véhicule renseigné avant de valider une affectation.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                Passez la course en &quot;confirmée&quot; dès qu&apos;un chauffeur est assigné.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </AdminPage>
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
          <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-line" />
          {sub}
        </div>
      )}
    </div>
  );
}
