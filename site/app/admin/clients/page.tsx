"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { htOf, orderAmountTTC } from "@/lib/price-display";
import { AdminPage } from "@/components/dashboard/ui";
import { useQueryParam } from "@/lib/use-query-state";
import { Building2, Clock, Euro, Search, ShoppingBag, Users, Plus } from "lucide-react";
import { CreateClientModal } from "@/components/admin/CreateClientModal";
import { isCountedOrder, isRevenueOrder } from "@/lib/revenue";

type ClientRow = {
  id: string;
  full_name: string | null;
  company: string | null;
  phone: string | null;
  createdAt: string;
  ordersCount: number;
  revenue: number;
  pending: number;
  activeNavettes: number;
  email?: string | null;
  guest?: boolean;
};

const PENDING_BILLING = ["a_regler", "virement_attendu", "a_debiter", "prelevement_en_cours", "en_retard"];
const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "-";
}

export default function AdminClientsPage() {
  return (
    <Suspense fallback={null}>
      <AdminClientsPageInner />
    </Suspense>
  );
}

function AdminClientsPageInner() {
  const supabase = createClient();
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [ordersThisMonth, setOrdersThisMonth] = useState(0);
  const [filter, setFilter] = useQueryParam("filter", "all");
  const [search, setSearch] = useQueryParam("q", "");
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const load = useCallback(async () => {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [{ data: profilesData }, { data: clientsData }, { data: orders }, { data: navettes }, monthOrders, { data: unpaidInvoices }] = await Promise.all([
      supabase.from("profiles").select("id, full_name, phone, created_at").eq("role", "client").order("created_at", { ascending: false }),
      supabase.from("clients").select("id, company_name"),
      supabase.from("orders").select("user_id, price_estimate, amount_due, pickup_address, dropoff_address, delai, status, client_type, payment_mode, billing_status, source, stripe_invoice_id, contact_name, contact_email, contact_phone, created_at"),
      supabase.from("navettes").select("user_id").eq("status", "active"),
      supabase.from("orders").select("id, status, billing_status, source, payment_mode", { count: "exact" }).gte("created_at", startOfMonth.toISOString()),
      supabase.from("invoices").select("client_id, total_amount, stripe_invoice_id").in("status", ["emise", "echec", "en_cours", "emission", "prete", "envoi", "retenue"]),
    ]);

    const companyById = new Map((clientsData ?? []).map((c) => [c.id, c.company_name as string | null]));
    const profiles = (profilesData ?? []).map((p) => ({ ...p, company: companyById.get(p.id) || null }));

    // Courses déjà portées par une facture non réglée : pas comptées deux fois.
    const invoiced = new Set((unpaidInvoices ?? []).map((i) => i.stripe_invoice_id).filter(Boolean));

    const rows: ClientRow[] = profiles.map((p) => {
      const own = (orders ?? []).filter((o) => o.user_id === p.id);
      const revenue = own.filter(isRevenueOrder).reduce((sum, o) => sum + (orderAmountTTC(o) ?? 0), 0);
      // Dû = courses à régler + factures non réglées ou à émettre (mêmes montants que la fiche client).
      const pending = own.filter((o: { billing_status: string | null; status: string; stripe_invoice_id: string | null; client_type: string | null }) => o.status !== "annulee" && (PENDING_BILLING.includes(o.billing_status ?? "") || (o.billing_status === "echec" && o.client_type === "entreprise")) && !invoiced.has(o.stripe_invoice_id)).reduce((sum, o) => sum + (orderAmountTTC(o) ?? 0), 0)
        + (unpaidInvoices ?? []).filter((i) => i.client_id === p.id).reduce((sum, i) => sum + Number(i.total_amount ?? 0), 0);
      const activeNavettes = (navettes ?? []).filter((n) => n.user_id === p.id).length;
      // La fiche société peut être vide : un client qui commande en tant qu'entreprise reste un pro.
      const company = p.company || (own.some((o: { client_type: string | null }) => o.client_type === "entreprise") ? "Entreprise" : null);
      return { id: p.id, full_name: p.full_name, company, phone: p.phone, createdAt: p.created_at, ordersCount: own.filter(isCountedOrder).length, revenue, pending, activeNavettes };
    });

    // Clients de la page publique : pas de compte, seulement les coordonnées saisies sur la commande.
    const guests = new Map<string, ClientRow & { pro: boolean }>();
    for (const o of orders ?? []) {
      const email = o.contact_email?.trim().toLowerCase();
      if (o.user_id || !email) continue;
      const g = guests.get(email) ?? {
        id: `guest:${email}`, guest: true, email, pro: false,
        full_name: null, company: null, phone: null,
        createdAt: o.created_at, ordersCount: 0, revenue: 0, pending: 0, activeNavettes: 0,
      };
      if (isCountedOrder(o)) g.ordersCount += 1;
      if (isRevenueOrder(o)) g.revenue += orderAmountTTC(o) ?? 0;
      if (o.status !== "annulee" && PENDING_BILLING.includes(o.billing_status ?? "")) g.pending += orderAmountTTC(o) ?? 0;
      if (o.client_type === "entreprise") g.pro = true;
      if (o.created_at < g.createdAt) g.createdAt = o.created_at;
      g.full_name = o.contact_name || g.full_name;
      g.phone = o.contact_phone || g.phone;
      guests.set(email, g);
    }
    const guestRows = [...guests.values()].map(({ pro, ...g }) => (
      pro ? { ...g, company: g.full_name, full_name: null } : g
    ));

    setClients([...rows, ...guestRows].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setOrdersThisMonth((monthOrders.data ?? []).filter(isCountedOrder).length);
    setLastRefresh(new Date());
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const total = clients.length;
  const withCompany = clients.filter((c) => c.company);
  const totalRevenue = clients.reduce((sum, c) => sum + c.revenue, 0);
  const newThisMonth = clients.filter((c) => {
    const created = new Date(c.createdAt);
    const now = new Date();
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  }).length;

  const pendingClients = clients.filter((c) => c.pending > 0).length;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (filter === "company" && !c.company) return false;
      if (filter === "particulier" && c.company) return false;
      if (filter === "pending" && c.pending <= 0) return false;
      if (!q) return true;
      return (c.full_name ?? "").toLowerCase().includes(q) || (c.company ?? "").toLowerCase().includes(q) || (c.phone ?? "").includes(q) || (c.email ?? "").toLowerCase().includes(q);
    });
  }, [clients, filter, search]);

  return (
    <AdminPage
      eyebrow={<>Gestion commerciale · Portefeuille &amp; facturation</>}
      title={<>Clients</>}
      actions={
        <>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/15 hover:text-white"
        >
          <Clock size={15} />
          {lastRefresh ? `Actualisé à ${new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(lastRefresh)}` : "Mise à jour en temps réel"}
        </button>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-accent-dark px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent hover:text-white"
        >
          <Plus size={16} />
          Nouveau client
        </button>
        </>
      }
    >
      <CreateClientModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        onSuccess={load} 
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Users} tone="gray" label="Total clients" value={String(total)} sub={newThisMonth > 0 ? `+${newThisMonth} ce mois-ci` : "Portefeuille actif"} />
        <StatCard icon={ShoppingBag} tone="gray" label="Commandes ce mois" value={String(ordersThisMonth)} sub="Hors annulées et échouées" />
        <StatCard icon={Euro} tone="orange" highlight label="CA clients généré" value={eur(totalRevenue)} sub={`${eur(htOf(totalRevenue))} HT · Cumul`} />
        <StatCard icon={Building2} tone="blue" label="Comptes entreprise" value={String(withCompany.length)} sub={total ? `${Math.round((withCompany.length / total) * 100)} % du portefeuille` : undefined} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] [&>*]:min-w-0">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {([
                ["all", "Tous", total],
                ["company", "Entreprises", withCompany.length],
                ["particulier", "Particuliers", total - withCompany.length],
                ["pending", "Facture en attente", pendingClients],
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
            <div className="relative">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-label" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher client, société…"
                className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-[12.5px] font-medium text-ink placeholder:text-label sm:w-[220px]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {visible.map((c) => {
              const displayName = c.company && !c.full_name ? c.company : c.full_name || "Client sans nom";
              return (
                <div key={c.id} className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)] sm:flex-row sm:items-center sm:justify-between">
                  <Link href={`/admin/clients/${encodeURIComponent(c.id)}`} className="group flex min-w-0 items-center gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${c.company ? "bg-ink text-white" : "bg-paper text-muted"}`}>
                      {initialsOf(displayName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-[13.5px] font-bold text-ink group-hover:underline">{displayName}</span>
                        {c.company ? (
                          <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-accent-dark">Entreprise</span>
                        ) : (
                          <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">Particulier</span>
                        )}
                        {c.guest && <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-medium text-muted">Sans compte</span>}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[10.5px] text-label">
                        {[c.company && c.full_name ? c.company : null, c.phone || "Téléphone non renseigné", c.guest ? c.email : null].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                  </Link>
                  <div className="flex shrink-0 items-center gap-4">
                    {c.pending > 0 ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-[10.5px] font-semibold text-amber-800">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Facture en attente · {eur(c.pending)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[10.5px] font-semibold text-green-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        À jour
                      </span>
                    )}
                    <div className="text-right">
                      <div className="font-mono text-[13px] font-bold text-ink tabular-nums">{eur(c.revenue)} TTC</div>
                      <div className="text-[10.5px] font-medium text-label">
                        {c.ordersCount} commande{c.ordersCount > 1 ? "s" : ""}
                        {c.activeNavettes > 0 && ` · ${c.activeNavettes} navette${c.activeNavettes > 1 ? "s" : ""}`}
                      </div>
                    </div>
                    <Link
                      href={`/admin/clients/${encodeURIComponent(c.id)}`}
                      className="flex items-center justify-center whitespace-nowrap rounded-lg bg-ink px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-ink/85 hover:text-white"
                    >
                      Voir la fiche
                    </Link>
                  </div>
                </div>
              );
            })}
            {visible.length === 0 && (
              <div className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-[13px] font-medium text-muted">
                Aucun client dans ce filtre.
              </div>
            )}
          </div>
        </div>

        {/* Colonne latérale */}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-bold text-ink">Portefeuille</h3>
              <span className="rounded-full bg-paper px-2.5 py-1 text-[10.5px] font-semibold text-muted">{total} compte{total > 1 ? "s" : ""}</span>
            </div>
            <div className="mt-4 flex flex-col gap-3.5">
              {(
                [
                  ["Entreprises & corporate", withCompany.length, "bg-accent"],
                  ["Particuliers", total - withCompany.length, "bg-sky-600"],
                ] as const
              ).map(([label, count, dot]) => {
                const pct = total ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={label} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[12px] font-semibold text-muted">
                      <span className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${dot}`} />
                        {label}
                      </span>
                      <span className="font-mono text-ink">{count} ({pct} %)</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper">
                      <div className={`h-full rounded-full ${dot}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <h3 className="text-[13px] font-bold text-ink">Repères commerciaux</h3>
            <ul className="mt-3 flex flex-col gap-2.5 text-[12px] font-medium text-muted">
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />Les nouveaux comptes entreprise s&apos;inscrivent depuis la page publique.</li>
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />Vérifiez le téléphone renseigné avant toute course urgente.</li>
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />Le CA généré inclut les pros (paiement à 30 j) et les particuliers payés.</li>
            </ul>
          </div>
        </div>
      </div>
    </AdminPage>
  );
}

const TONES = {
  gray: { box: "bg-paper text-muted" },
  orange: { box: "bg-orange-100 text-accent" },
  blue: { box: "bg-sky-100 text-sky-600" },
} as const;

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
  highlight = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  tone: keyof typeof TONES;
  highlight?: boolean;
}) {
  return (
    <div className={`rounded-xl border p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)] ${highlight ? "border-orange-200 bg-orange-50/70" : "border-line bg-white"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] leading-tight font-semibold tracking-[0.04em] text-label uppercase">{label}</div>
          <div className="mt-1 font-mono text-[24px] leading-none font-bold tracking-[-0.02em] text-ink tabular-nums">{value}</div>
        </div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${TONES[tone].box}`}>
          <Icon size={16} strokeWidth={2.25} />
        </div>
      </div>
      {sub && <div className="mt-3 truncate text-[11px] leading-snug font-medium text-muted">{sub}</div>}
    </div>
  );
}
