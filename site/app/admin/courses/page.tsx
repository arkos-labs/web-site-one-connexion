"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { statusPatch } from "@/lib/order-status";
import { ADMIN_VISIBLE_ORDERS } from "@/lib/admin-order-filter";
import { isRevenueOrder } from "@/lib/revenue";
import { natureLabel } from "@/lib/order-nature";
import { htOf, orderAmountTTC } from "@/lib/price-display";
import { AdminPage } from "@/components/dashboard/ui";
import { useQueryParam } from "@/lib/use-query-state";
import { isScheduledAfterToday, orderScheduledAt } from "@/lib/order-schedule";
import { CheckCircle2, Clock, Download, Plus, Search, Truck, X } from "lucide-react";
import { CreateOrderModal } from "@/components/admin/CreateOrderModal";

const STATUS_DISPLAY: Record<string, string> = {
  en_attente: "À accepter",
  pending: "À accepter",
  assigned: "Assignée",
  driver_accepted: "Acceptée",
  confirmee: "Confirmée",
  in_progress: "En cours",
  en_cours: "En cours",
  picked_up: "Enlevée",
  delivered: "Livrée",
  livree: "Livrée",
  cancelled: "Annulée",
  annulee: "Annulée",
};

const ORDER_STATUSES = [
  "en_attente", "assigned", "driver_accepted", "confirmee",
  "in_progress", "en_cours", "picked_up", "delivered", "livree",
  "cancelled", "annulee",
];

const DONE = ["delivered", "livree"];
const CANCELLED = ["cancelled", "annulee"];
const TERMINAL_STATUSES = [...DONE, ...CANCELLED];
const PAGE_SIZE = 6;

type Order = {
  id: string;
  tracking_code: string;
  pickup_address: string;
  dropoff_address: string;
  status: string;
  driver_accepted_at?: string | null;
  picked_up_at?: string | null;
  delivered_at?: string | null;
  price_estimate: number | null;
  amount_due?: number | string | null;
  created_at: string;
  user_id: string | null;
  driver_id: string | null;
  format: string | null;
  delai: string | null;
  nature?: string | null;
  nature_detail?: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  stops: { address: string; contact_name?: string; contact_phone?: string }[] | null;
  billing_status?: string | null;
  payment_mode?: string | null;
  source?: string | null;
  scheduled_at?: string | null;
  notes?: string | null;
};

const fmtDateTime = (iso: string) => {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit" }).format(d);
  const time = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(d);
  return `${date} · ${time}`;
};
const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

function statusPill(o: Order) {
  if (o.status === "en_attente" || o.status === "pending") return { label: "À accepter", cls: "bg-amber-50 text-amber-800", dot: "bg-amber-500" };
  if (DONE.includes(o.status)) return { label: "Livrée", cls: "bg-green-50 text-green-700", dot: "bg-green-500" };
  if (CANCELLED.includes(o.status)) return { label: "Annulée", cls: "bg-red-50 text-red-700", dot: "bg-red-500" };
  return { label: STATUS_DISPLAY[o.status] ?? o.status, cls: "bg-sky-50 text-sky-700", dot: "bg-sky-500" };
}

export default function CoursesListPage() {
  return (
    <Suspense fallback={null}>
      <CoursesListInner />
    </Suspense>
  );
}

function CoursesListInner() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [profiles, setProfiles] = useState<Map<string, { full_name: string | null; company: string | null }>>(new Map());
  const [drivers, setDrivers] = useState<Map<string, string>>(new Map());
  const [filter, setFilter] = useQueryParam("filter", "a_accepter");
  const [search, setSearch] = useQueryParam("q", "");
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(searchParams.get("new") === "1");
  const [page, setPage] = useState(0);

  const load = useCallback(async () => {
    const { data: ordersData } = await supabase
      .from("orders")
      .select("id, tracking_code, pickup_address, dropoff_address, status, price_estimate, amount_due, created_at, user_id, driver_id, format, delai, nature, nature_detail, contact_name, contact_phone, stops, billing_status, payment_mode, source, scheduled_at, notes, driver_accepted_at, picked_up_at, delivered_at")
      .or(ADMIN_VISIBLE_ORDERS)
      .order("created_at", { ascending: false });

    const rows = (ordersData ?? []) as Order[];
    setOrders(rows);

    const userIds = [...new Set(rows.map((o) => o.user_id).filter(Boolean))];
    if (userIds.length) {
      const [{ data }, { data: clientRows }] = await Promise.all([
        supabase.from("profiles").select("id, full_name").in("id", userIds),
        supabase.from("clients").select("id, company_name").in("id", userIds),
      ]);
      const companyById = new Map((clientRows ?? []).map((c: { id: string; company_name: string | null }) => [c.id, c.company_name]));
      setProfiles(new Map((data ?? []).map((p: { id: string; full_name: string | null }) => [p.id, { ...p, company: companyById.get(p.id) || null }])));
    }

    const { data: driversData } = await supabase.from("drivers").select("id, name, auth_id");
    const map = new Map<string, string>();
    (driversData ?? []).forEach((d: { id: string; name: string; auth_id: string | null }) => {
      map.set(d.id, d.name);
      if (d.auth_id) map.set(d.auth_id, d.name);
    });
    setDrivers(map);

    setLastRefresh(new Date());
  }, [supabase]);

  useEffect(() => {
    load();
    // Les statuts avancent seuls quand le chauffeur valide dans son app.
    const channel = supabase
      .channel("admin-courses")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load, supabase]);
  useEffect(() => { setPage(0); }, [filter, search]);

  const acceptOrder = async (id: string) => {
    await supabase.from("orders").update({ status: "confirmee" }).eq("id", id);
    load();
  };

  const updateStatus = async (id: string, status: string) => {
    const order = orders.find((o) => o.id === id);
    await supabase.from("orders").update(statusPatch(status, order ?? {})).eq("id", id);
    load();
  };

  const isUpcoming = (o: Order) => !TERMINAL_STATUSES.includes(o.status) && isScheduledAfterToday(orderScheduledAt(o));
  // À accepter : toutes les courses en attente, payées ou non (un avertissement est affiché à l'acceptation si non payée).
  const isToAccept = (o: Order) => o.status === "en_attente" || o.status === "pending";

  const aAccepterCount = orders.filter(isToAccept).length;
  const aVenirCount = orders.filter(isUpcoming).length;
  const termineesCount = orders.filter((o) => TERMINAL_STATUSES.includes(o.status)).length;
  const livreesCount = orders.filter((o) => DONE.includes(o.status)).length;
  const annuleesCount = orders.filter((o) => CANCELLED.includes(o.status)).length;
  const todayKey = new Date().toDateString();
  const todayTotal = orders
    .filter((o) => new Date(o.created_at).toDateString() === todayKey && !CANCELLED.includes(o.status) && isRevenueOrder(o))
    .reduce((sum, o) => sum + (orderAmountTTC(o) ?? 0), 0);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter === "a_accepter" && !isToAccept(o)) return false;
      if (filter === "a_venir" && !isUpcoming(o)) return false;
      if (filter === "terminees" && !TERMINAL_STATUSES.includes(o.status)) return false;
      if (!q) return true;
      return (
        (o.tracking_code ?? "").toLowerCase().includes(q) ||
        o.pickup_address.toLowerCase().includes(q) ||
        o.dropoff_address.toLowerCase().includes(q)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, filter, search]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = visible.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const clientName = (userId: string | null, contact?: string | null) => {
    if (!userId) return contact || "Client particulier";
    const p = profiles.get(userId);
    return p?.company || p?.full_name || contact || "Client particulier";
  };

  const exportCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      ["Course", "Date", "Client", "Départ", "Arrivée", "Chauffeur", "Statut", "Montant TTC"].join(";"),
      ...visible.map((o) => {
        const ttc = orderAmountTTC(o);
        return [
          o.tracking_code ?? o.id.slice(0, 8),
          fmtDateTime(o.created_at),
          clientName(o.user_id, o.contact_name),
          o.pickup_address,
          o.dropoff_address,
          (o.driver_id && drivers.get(o.driver_id)) || "",
          statusPill(o).label,
          ttc !== null ? ttc.toFixed(2).replace(".", ",") : "",
        ].map((v) => esc(String(v))).join(";");
      }),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `courses-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminPage
      eyebrow={<>Courses · Suivi &amp; historique</>}
      title={<>Courses</>}
      actions={
        <>
          <button onClick={load} className="flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/15 hover:text-white">
            <Clock size={14} />
            {lastRefresh ? `Actualisé à ${new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(lastRefresh)}` : "Actualiser"}
          </button>
          <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 rounded-lg bg-accent-dark px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent hover:text-white">
            <Plus size={14} /> Nouvelle course
          </button>
        </>
      }
    >
      <CreateOrderModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={load}
        profiles={Array.from(profiles.values()) as any[]}
        drivers={Array.from(drivers.entries()).map(([id, name]) => ({ id, name }))}
      />

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard icon={Clock} tone="amber" label="À accepter" value={String(aAccepterCount)} sub="En attente de validation" />
        <StatCard
          icon={CheckCircle2}
          tone="green"
          label="Terminées"
          value={String(termineesCount)}
          sub={`${livreesCount} livrée${livreesCount > 1 ? "s" : ""} · ${annuleesCount} annulée${annuleesCount > 1 ? "s" : ""}`}
        />
        <StatCard
          icon={Truck}
          tone="orange"
          label="Total"
          value={String(orders.length)}
          sub={<><span className="font-mono font-bold text-accent-dark">{eur(todayTotal)}</span> TTC sur la journée</>}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {([
            ["a_accepter", "À accepter", aAccepterCount],
            ["a_venir", "À venir", aVenirCount],
            ["terminees", "Terminées", termineesCount],
          ] as const).map(([key, label, count]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${
                filter === key ? "bg-accent-dark text-white" : "border border-line bg-white text-muted hover:text-ink"
              }`}
            >
              {label}
              <span className={`rounded-full px-1.5 py-0.5 text-[10.5px] ${filter === key ? "bg-white/20" : "bg-paper"}`}>{count}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-label" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher code, adresse, client…"
              className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-[12.5px] font-medium text-ink placeholder:text-label sm:w-[250px]"
            />
          </div>
          <button onClick={exportCsv} className="flex items-center justify-center gap-2 rounded-lg border border-line bg-white px-3.5 py-2 text-[12.5px] font-semibold text-ink transition-colors hover:bg-paper">
            <Download size={14} /> Exporter CSV
          </button>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-paper font-mono text-[10px] tracking-[0.04em] text-label uppercase">
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-2 py-3 font-semibold">Client</th>
                <th className="px-2 py-3 font-semibold">Trajet</th>
                <th className="px-2 py-3 font-semibold">Chauffeur</th>
                <th className="px-2 py-3 font-semibold">Statut</th>
                <th className="px-2 py-3 text-right font-semibold">Montant TTC</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[13px] font-medium text-muted">Aucune course dans ce filtre.</td>
                </tr>
              )}
              {pageRows.map((o) => {
                const isOpen = selectedOrder === o.id;
                const driverName = o.driver_id ? drivers.get(o.driver_id) : null;
                const st = statusPill(o);
                const ttc = orderAmountTTC(o);
                const sub = [o.format, o.nature ? natureLabel(o.nature, o.nature_detail) : null].filter(Boolean).join(" · ");
                return (
                  <React.Fragment key={o.id}>
                    <tr className="border-t border-line align-middle">
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="font-mono text-[11px] font-bold text-ink">#{o.tracking_code ?? o.id.slice(0, 8)}</div>
                        <div className="font-mono text-[10.5px] text-label">{fmtDateTime(o.created_at)}</div>
                      </td>
                      <td className="px-2 py-3">
                        <div className="text-[12.5px] font-bold text-ink">{clientName(o.user_id, o.contact_name)}</div>
                        {sub && <div className="text-[10.5px] text-label">{sub}</div>}
                      </td>
                      <td className="px-2 py-3 text-[12px] font-medium text-ink">
                        <div className="max-w-[240px]">
                          <span title={o.pickup_address}>{o.pickup_address}</span>
                          <span className="mx-1 text-label">→</span>
                          <span title={o.dropoff_address}>{o.dropoff_address}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-[12px] font-medium text-ink">
                        {driverName ?? <span className="text-muted">Non assigné</span>}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${st.cls}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-right font-mono text-[12.5px] font-bold text-ink tabular-nums">
                        {ttc !== null ? eur(ttc) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {o.status === "en_attente" ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                if (o.billing_status !== "paye" && o.source !== "admin" && !window.confirm("Cette course n'a pas été payée. L'accepter quand même ?")) return;
                                acceptOrder(o.id);
                              }}
                              className="rounded-md bg-accent-dark px-3 py-1 text-[11px] font-semibold text-white hover:bg-accent hover:text-white"
                            >
                              Accepter
                            </button>
                            <button
                              onClick={() => {
                                if (!window.confirm("Refuser cette course ? Elle passera en annulée.")) return;
                                updateStatus(o.id, "annulee");
                              }}
                              className="flex items-center gap-1 rounded-md border border-red-200 bg-white px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                            >
                              <X size={12} /> Refuser
                            </button>
                          </div>
                        ) : DONE.includes(o.status) && o.user_id ? (
                          <Link href={`/admin/clients/${o.user_id}`} className="rounded-md border border-line px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-paper">
                            Facture
                          </Link>
                        ) : (
                          <button
                            onClick={() => setSelectedOrder(isOpen ? null : o.id)}
                            className="rounded-md border border-line px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-paper"
                          >
                            Détails
                          </button>
                        )}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-paper/60">
                        <td colSpan={7} className="px-4 py-3">
                          <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
                            {o.format && <DetailRow label="Format" value={o.format} />}
                            {o.delai && <DetailRow label="Délai" value={o.delai} />}
                            {ttc !== null && <DetailRow label="Prix" value={`${ttc.toFixed(2)} € TTC (${htOf(ttc).toFixed(2)} € HT)`} />}
                            <DetailRow label="Créée" value={new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(o.created_at))} />
                            {o.contact_name && <DetailRow label="Contact" value={o.contact_name} />}
                            {o.contact_phone && <DetailRow label="Tél." value={o.contact_phone} />}
                            {driverName && <DetailRow label="Chauffeur" value={driverName} />}
                            {o.stops && o.stops.length > 0 && <DetailRow label="Étapes" value={o.stops.map((s) => s.address).join(" → ")} />}
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className="rounded-lg border border-line bg-white px-2 py-1 text-[11px] font-medium text-ink">
                              {ORDER_STATUSES.map((s) => (<option key={s} value={s}>{STATUS_DISPLAY[s] ?? s}</option>))}
                            </select>
                            {o.status === "en_attente" && (
                              <button onClick={() => updateStatus(o.id, "annulee")} className="flex items-center gap-1 rounded-md border border-red-200 bg-white px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50">
                                <X size={12} /> Refuser
                              </button>
                            )}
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
        <div className="flex items-center justify-between gap-3 border-t border-line bg-paper px-4 py-3">
          <span className="text-[11px] font-medium text-muted">
            {visible.length === 0
              ? "Aucune course"
              : `Affichage ${safePage * PAGE_SIZE + 1}–${Math.min((safePage + 1) * PAGE_SIZE, visible.length)} sur ${visible.length} course${visible.length > 1 ? "s" : ""}`}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(0, safePage - 1))}
              disabled={safePage === 0}
              className="rounded-md border border-line bg-white px-3 py-1 text-[11px] font-semibold text-ink hover:bg-paper disabled:opacity-40"
            >
              Précédent
            </button>
            <button
              onClick={() => setPage(Math.min(pageCount - 1, safePage + 1))}
              disabled={safePage >= pageCount - 1}
              className="rounded-md border border-line bg-white px-3 py-1 text-[11px] font-semibold text-ink hover:bg-paper disabled:opacity-40"
            >
              Suivant
            </button>
          </div>
        </div>
      </section>
    </AdminPage>
  );
}

const TONES = {
  amber: { box: "bg-amber-100 text-amber-600", dot: "bg-amber-500" },
  green: { box: "bg-green-100 text-green-600", dot: "bg-green-500" },
  orange: { box: "bg-orange-100 text-accent", dot: "bg-accent" },
} as const;

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: React.ReactNode;
  tone: keyof typeof TONES;
}) {
  const t = TONES[tone];
  return (
    <div className="rounded-xl border border-line bg-white p-2.5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-mono text-[9px] leading-tight font-semibold tracking-[0.04em] text-label uppercase sm:text-[10px]">{label}</div>
          <div className="mt-1 font-mono text-[20px] leading-none font-bold tracking-[-0.02em] text-ink tabular-nums sm:text-[26px]">{value}</div>
        </div>
        <div className={`hidden h-9 w-9 shrink-0 sm:flex items-center justify-center rounded-full ${t.box}`}>
          <Icon size={16} strokeWidth={2.25} />
        </div>
      </div>
      {sub && (
        <div className="mt-2 flex items-start gap-1.5 text-[10px] leading-snug sm:mt-3 sm:text-[11px] font-medium text-muted">
          <span className={`mt-[4px] h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} />
          <span className="min-w-0">{sub}</span>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-label">{label}</div>
      <div className="text-[12px] font-semibold text-ink">{value}</div>
    </div>
  );
}
