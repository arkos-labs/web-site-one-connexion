"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { AdminPage } from "@/components/dashboard/ui";
import { useQueryParam } from "@/lib/use-query-state";
import { CheckCircle2, Clock, Plus, Search, ShieldCheck, UserRound, Users, Zap } from "lucide-react";

type Driver = {
  id: string;
  name: string;
  phone: string | null;
  vehicle: string | null;
  status: "disponible" | "en_course" | "hors_service";
  notes: string | null;
};

type AssignedCourse = {
  key: string;
  type: "commande" | "navette";
  label: string;
  route: string;
};

const todayDateStr = () => new Date().toISOString().slice(0, 10);

const STATUS_LABEL: Record<Driver["status"], string> = {
  disponible: "Disponible",
  en_course: "En course",
  hors_service: "Hors service",
};

const STATUS_BADGE: Record<Driver["status"], string> = {
  disponible: "bg-green-50 text-green-700",
  en_course: "bg-accent/10 text-accent",
  hors_service: "bg-slate-100 text-slate-500",
};

const STATUS_BAR: Record<Driver["status"], string> = {
  disponible: "before:bg-green-500",
  en_course: "before:bg-blue-500",
  hors_service: "before:bg-line",
};

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

export default function AdminChauffeursPage() {
  return (
    <Suspense fallback={null}>
      <AdminChauffeursPageInner />
    </Suspense>
  );
}

function AdminChauffeursPageInner() {
  const supabase = createClient();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [coursesByDriver, setCoursesByDriver] = useState<Record<string, AssignedCourse[]>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useQueryParam("filter", "all");
  const [search, setSearch] = useQueryParam("q", "");
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const load = useCallback(async () => {
    const [{ data }, { data: orders }, { data: navettes }] = await Promise.all([
      supabase.from("drivers").select("*").order("name"),
      supabase
        .from("orders")
        .select("id, tracking_code, pickup_address, dropoff_address, driver_id, status")
        .not("driver_id", "is", null)
        .neq("status", "livree")
        .neq("status", "delivered")
        .neq("status", "annulee")
        .neq("status", "cancelled"),
      supabase
        .from("navettes")
        .select("id, name, pickup_address, dropoff_address, driver_id, last_dispatch_date")
        .not("driver_id", "is", null)
        .eq("status", "active")
        .eq("last_dispatch_date", todayDateStr()),
    ]);

    const driverRows = (data ?? []) as (Driver & { auth_id?: string | null })[];
    setDrivers(driverRows);

    // Photos des chauffeurs : ajoutées par eux depuis l'appli chauffeur, lues côté serveur.
    fetch("/api/admin/drivers")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.photos && setPhotos(d.photos))
      .catch(() => {});

    const authIdToDriverId = new Map(
      driverRows.filter((d) => d.auth_id).map((d) => [d.auth_id!, d.id])
    );

    const resolveDriverId = (rawId: string) => authIdToDriverId.get(rawId) ?? rawId;

    const byDriver: Record<string, AssignedCourse[]> = {};
    (orders ?? []).forEach((o) => {
      if (!o.driver_id) return;
      const dId = resolveDriverId(o.driver_id);
      (byDriver[dId] ??= []).push({
        key: `order-${o.id}`,
        type: "commande",
        label: o.tracking_code ?? o.id.slice(0, 8),
        route: `${o.pickup_address} → ${o.dropoff_address}`,
      });
    });
    (navettes ?? []).forEach((n) => {
      if (!n.driver_id) return;
      const dId = resolveDriverId(n.driver_id);
      (byDriver[dId] ??= []).push({
        key: `navette-${n.id}`,
        type: "navette",
        label: n.name,
        route: `${n.pickup_address} → ${n.dropoff_address}`,
      });
    });
    setCoursesByDriver(byDriver);
    setLastRefresh(new Date());
  }, [supabase]);

  useEffect(() => {
    load();

    const channel = supabase
      .channel("admin-driver-status-chauffeurs")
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

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return;
    setCreating(true);
    try {
      // Crée le compte de connexion ET la fiche chauffeur : sans compte, le chauffeur ne peut pas se connecter
      const res = await fetch("/api/admin/create-driver", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, vehicle, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'ajouter le chauffeur.");
        return;
      }
      setName("");
      setPhone("");
      setVehicle("");
      setEmail("");
      setPassword("");
      load();
    } catch {
      setError("Impossible d'ajouter le chauffeur.");
    } finally {
      setCreating(false);
    }
  };

  const updateStatus = async (id: string, status: Driver["status"]) => {
    await supabase.from("drivers").update({ status }).eq("id", id);
    load();
  };

  const total = drivers.length;
  const disponibles = drivers.filter((d) => d.status === "disponible" && (coursesByDriver[d.id] ?? []).length === 0);
  const enCourse = drivers.filter((d) => d.status === "en_course" || (coursesByDriver[d.id] ?? []).length > 0);
  const disponibilite = total ? Math.round(((disponibles.length + enCourse.length) / total) * 100) : 0;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drivers.filter((d) => {
      const isEnCourse = d.status === "en_course" || (coursesByDriver[d.id] ?? []).length > 0;
      const isDisponible = d.status === "disponible" && !isEnCourse;
      const isHorsService = d.status === "hors_service";
      
      let matchFilter = true;
      if (filter === "disponible") matchFilter = isDisponible;
      if (filter === "en_course") matchFilter = isEnCourse;
      if (filter === "hors_service") matchFilter = isHorsService;

      if (filter !== "all" && !matchFilter) return false;

      if (!q) return true;
      return d.name.toLowerCase().includes(q) || (d.vehicle ?? "").toLowerCase().includes(q) || (d.phone ?? "").includes(q);
    });
  }, [drivers, filter, search, coursesByDriver]);

  return (
    <AdminPage
      eyebrow={<>Gestion de flotte · Annuaire &amp; disponibilité</>}
      title={<>Chauffeurs</>}
      actions={
        <>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/15 hover:text-white"
        >
          <Clock size={15} />
          {lastRefresh ? `Actualisé à ${new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(lastRefresh)}` : "Mise à jour en temps réel"}
        </button>
        <a href="#ajout-chauffeur" className="flex items-center gap-2 rounded-lg bg-accent-dark px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent hover:text-white">
          <Plus size={14} /> Nouveau chauffeur
        </a>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Users} tone="gray" label="Total chauffeurs" value={String(total)} sub={`${total} enregistré${total > 1 ? "s" : ""} dans l'annuaire`} />
        <StatCard icon={CheckCircle2} tone="orange" highlight label="Disponibles" value={String(disponibles.length)} sub={disponibles.slice(0, 2).map((d) => d.name).join(", ") || "Aucun disponible"} />
        <StatCard icon={Zap} tone="blue" label="En course" value={String(enCourse.length)} sub={enCourse.map((d) => d.name.split(" ")[0]).join(" + ") || "Aucun transit actif"} />
        <StatCard icon={ShieldCheck} tone="green" label="Disponibilité flotte" value={`${disponibilite}%`} sub="Disponibles + en course" />
      </div>

      <div id="ajout-chauffeur" className="flex scroll-mt-4 flex-col gap-4 rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <h2 className="font-mono text-[11px] font-bold tracking-[0.05em] text-ink uppercase">Ajout rapide d&apos;un chauffeur</h2>
        </div>
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Nom &amp; prénom</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Karim Benali" className="rounded-lg border border-line bg-paper px-3 py-2 text-[12.5px] font-medium text-ink placeholder:text-label" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Téléphone mobile</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={10} placeholder="06 12 34 56 78" className="rounded-lg border border-line bg-paper px-3 py-2 text-[12.5px] font-medium text-ink placeholder:text-label" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Véhicule &amp; immatriculation</label>
            <input value={vehicle} onChange={(e) => setVehicle(e.target.value)} placeholder="Mercedes E (AB-482-CD)" className="rounded-lg border border-line bg-paper px-3 py-2 text-[12.5px] font-medium text-ink placeholder:text-label" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Email de connexion</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="chauffeur@exemple.com" autoComplete="off" className="rounded-lg border border-line bg-paper px-3 py-2 text-[12.5px] font-medium text-ink placeholder:text-label" required />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3">
            <label className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Mot de passe</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} placeholder="8 caractères minimum" autoComplete="new-password" className="rounded-lg border border-line bg-paper px-3 py-2 text-[12.5px] font-medium text-ink placeholder:text-label" required />
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={creating} className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent-dark px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent hover:text-white disabled:opacity-60">
              <Plus size={14} /> {creating ? "Création…" : "Ajouter"}
            </button>
          </div>
        </form>
        {error && <p className="text-[13px] font-medium text-red-500">{error}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] [&>*]:min-w-0">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-[16px] font-bold text-ink">Annuaire des chauffeurs</h2>
            <div className="relative">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-label" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher chauffeur…"
                className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-[12.5px] font-medium text-ink placeholder:text-label sm:w-[220px]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {visible.map((d) => {
              const assigned = coursesByDriver[d.id] ?? [];
              const isOccupied = assigned.length > 0;
              const displayStatus = isOccupied ? "en_course" : d.status;
              const pill =
                displayStatus === "disponible"
                  ? "bg-green-50 text-green-700"
                  : displayStatus === "en_course"
                  ? "bg-sky-50 text-sky-700"
                  : "bg-paper text-muted";

              return (
                <div key={d.id} className="rounded-xl border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Link href={`/admin/chauffeurs/${d.id}`} className="group flex min-w-0 items-center gap-3">
                      {photos[d.id] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photos[d.id]} alt={`Photo de ${d.name}`} className="h-11 w-11 shrink-0 rounded-full object-cover" />
                      ) : (
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${d.status === "hors_service" ? "bg-paper text-muted" : "bg-ink text-white"}`}>
                          {initialsOf(d.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[14px] font-bold text-ink group-hover:underline">{d.name}</span>
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${pill}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${displayStatus === "disponible" ? "bg-green-500" : displayStatus === "en_course" ? "bg-sky-500" : "bg-label"}`} />
                            {STATUS_LABEL[displayStatus]}
                          </span>
                          {assigned.length > 0 && (
                            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10.5px] font-semibold text-sky-700">
                              {assigned.length} course{assigned.length > 1 ? "s" : ""} sur son app
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[11px] text-label">
                          {[d.vehicle || "Véhicule non renseigné", d.phone].filter(Boolean).join(" · ")}
                        </div>
                      </div>
                    </Link>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/chauffeurs/${d.id}`}
                        className="flex items-center justify-center whitespace-nowrap rounded-lg border border-line bg-white px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-colors hover:bg-paper"
                      >
                        Voir la fiche
                      </Link>
                      {d.status !== "hors_service" && (
                        <Link
                          href="/admin/dispatch"
                          className="flex items-center justify-center whitespace-nowrap rounded-lg bg-accent-dark px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-accent hover:text-white"
                        >
                          {assigned.length > 0 ? "Envoyer une autre course" : "Assigner course"}
                        </Link>
                      )}
                    </div>
                  </div>

                  {assigned.length > 0 && (
                    <div className="mt-3 ml-14 flex flex-col gap-1.5 border-t border-line pt-3">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Sur son application</span>
                      {assigned.map((c) => (
                        <div key={c.key} className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${c.type === "navette" ? "bg-sky-50 text-sky-700" : "bg-paper text-muted"}`}>
                            {c.type === "navette" ? "Navette" : "Course"}
                          </span>
                          <span className="font-semibold text-ink">{c.label}</span>
                          <span className="text-label">·</span>
                          <span className="truncate">{c.route}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {visible.length === 0 && (
              <div className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-[13px] font-medium text-muted">
                Aucun chauffeur dans ce filtre.
              </div>
            )}
          </div>
        </div>

        {/* Colonne latérale */}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-bold text-ink">Répartition par statut</h3>
              <span className="rounded-full bg-paper px-2.5 py-1 text-[10.5px] font-semibold text-muted">{total} chauffeur{total > 1 ? "s" : ""}</span>
            </div>
            <div className="mt-4 flex flex-col gap-3.5">
              {(
                [
                  ["disponible", "Disponibles", "bg-green-500"],
                  ["en_course", "En course", "bg-sky-500"],
                  ["hors_service", "Hors service", "bg-label"],
                ] as const
              ).map(([status, label, dot]) => {
                const count =
                  status === "disponible" ? disponibles.length : status === "en_course" ? enCourse.length : drivers.filter((d) => d.status === "hors_service").length;
                const pct = total ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={status} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[12px] font-semibold text-muted">
                      <span className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${dot}`} />
                        {label}
                      </span>
                      <span className="font-mono text-ink">{count} ({pct}%)</span>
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
            <div className="flex items-center gap-2">
              <UserRound size={15} className="text-label" />
              <h3 className="text-[13px] font-bold text-ink">Repères d&apos;affectation</h3>
            </div>
            <ul className="mt-3 flex flex-col gap-2.5 text-[12px] font-medium text-muted">
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />Privilégiez un chauffeur disponible proche de la prise en charge.</li>
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />Repassez un chauffeur en &quot;hors service&quot; dès qu&apos;il termine sa journée.</li>
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />Tenez le véhicule à jour pour fiabiliser le dispatch.</li>
            </ul>
          </div>
        </div>
      </div>
    </AdminPage>
  );
}

const TONES = {
  gray: { box: "bg-paper text-muted", dot: "bg-label" },
  green: { box: "bg-green-100 text-green-600", dot: "bg-green-500" },
  orange: { box: "bg-orange-100 text-accent", dot: "bg-accent" },
  blue: { box: "bg-sky-100 text-sky-600", dot: "bg-sky-500" },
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
  const t = TONES[tone];
  return (
    <div className={`rounded-xl border p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)] ${highlight ? "border-orange-200 bg-orange-50/70" : "border-line bg-white"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] leading-tight font-semibold tracking-[0.04em] text-label uppercase">{label}</div>
          <div className="mt-1 font-mono text-[26px] leading-none font-bold tracking-[-0.02em] text-ink tabular-nums">{value}</div>
        </div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${t.box}`}>
          <Icon size={16} strokeWidth={2.25} />
        </div>
      </div>
      {sub && (
        <div className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug font-medium text-muted">
          <span className={`mt-[4px] h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} />
          <span className="min-w-0 truncate">{sub}</span>
        </div>
      )}
    </div>
  );
}
