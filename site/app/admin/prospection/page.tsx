"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AdminPage } from "@/components/dashboard/ui";

type Status = "a_contacter" | "contacte" | "interesse" | "pas_interesse" | "client";
type Filter = Status | "all" | "repondu";

type Contact = {
  email: string;
  name: string | null;
  category: string | null;
  phone: string | null;
  website: string | null;
  postcode: string | null;
  city: string | null;
  status: Status;
  notes: string | null;
  sent_at: string | null;
  replied_at: string | null;
};

type Reply = {
  message_id: string;
  email: string;
  from_address: string;
  received_at: string;
  subject: string | null;
  excerpt: string | null;
  stop: boolean;
  handled: boolean;
};

const STATUSES: { key: Status; label: string }[] = [
  { key: "a_contacter", label: "À contacter" },
  { key: "contacte", label: "Contactés" },
  { key: "interesse", label: "Intéressés" },
  { key: "client", label: "Clients" },
  { key: "pas_interesse", label: "Pas intéressés" },
];
const FILTERS: { key: Filter; label: string }[] = [
  { key: "contacte", label: "Contactés" },
  { key: "repondu", label: "Ont répondu" },
  { key: "interesse", label: "Intéressés" },
  { key: "client", label: "Clients" },
  { key: "pas_interesse", label: "Pas intéressés" },
  { key: "a_contacter", label: "À contacter" },
  { key: "all", label: "Tous" },
];
const PAGE = 50;

const dateTimeFr = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });

export default function AdminProspectionPage() {
  const supabase = useMemo(() => createClient(), []);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [rows, setRows] = useState<Contact[]>([]);
  const [counts, setCounts] = useState<Partial<Record<Filter, number>>>({});
  const [filter, setFilter] = useState<Filter>("contacte");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let live = true;
    (async () => {
      const count = (key: Filter) => {
        const q = supabase.from("prospect_contacts").select("email", { count: "exact", head: true });
        if (key === "all") return q;
        return key === "repondu" ? q.not("replied_at", "is", null) : q.eq("status", key);
      };
      const [list, ...results] = await Promise.all([
        supabase.from("prospect_replies").select("*").order("received_at", { ascending: false }).limit(100),
        ...FILTERS.map((f) => count(f.key)),
      ]);
      if (!live) return;
      if (list.error) setError(list.error.message);
      setReplies((list.data ?? []) as Reply[]);
      setCounts(Object.fromEntries(FILTERS.map((f, i) => [f.key, results[i].count ?? 0])));
    })();
    return () => {
      live = false;
    };
  }, [supabase, version]);

  useEffect(() => {
    let live = true;
    (async () => {
      let q = supabase.from("prospect_contacts").select("*", { count: "exact" });
      if (filter === "repondu") q = q.not("replied_at", "is", null);
      else if (filter !== "all") q = q.eq("status", filter);
      // La saisie est nettoyée : virgules et parenthèses ont un sens dans un filtre « or ».
      const term = search.replace(/[,()%*\\]/g, " ").trim();
      if (term) q = q.or(`name.ilike.%${term}%,email.ilike.%${term}%,city.ilike.%${term}%,category.ilike.%${term}%`);
      const { data, count, error } = await q
        .order("sent_at", { ascending: false, nullsFirst: false })
        .order("email")
        .range(page * PAGE, page * PAGE + PAGE - 1);
      if (!live) return;
      if (error) setError(error.message);
      setRows((data ?? []) as Contact[]);
      setTotal(count ?? 0);
      setLoading(false);
    })();
    return () => {
      live = false;
    };
  }, [supabase, filter, search, page, version]);

  async function save(email: string, patch: Partial<Contact>) {
    const { error } = await supabase.from("prospect_contacts").update(patch).eq("email", email);
    if (error) setError(error.message);
    reload();
  }

  async function setHandled(id: string, handled: boolean) {
    const { error } = await supabase.from("prospect_replies").update({ handled }).eq("message_id", id);
    if (error) setError(error.message);
    reload();
  }

  async function remove(c: Contact) {
    if (!window.confirm(`Supprimer définitivement ${c.name ?? c.email} et ses réponses ?`)) return;
    const { error } = await supabase.from("prospect_contacts").delete().eq("email", c.email);
    if (error) setError(error.message);
    reload();
  }

  const waiting = replies.filter((r) => !r.handled).length;

  return (
    <AdminPage
      eyebrow="Prospection · Développement commercial"
      title="Suivi de la prospection"
      subtitle="Les mails envoyés par le Raspberry depuis contact@oneconnexion.com et les réponses reçues."
    >
      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <section className="mb-8">
        <h2 className="mb-3 text-[15px] font-bold text-ink">
          Réponses reçues {waiting > 0 && <span className="ml-1 rounded-full bg-accent-dark px-2 py-0.5 text-[11px] text-white">{waiting} à traiter</span>}
        </h2>
        {replies.length === 0 ? (
          <p className="rounded-xl border border-line bg-white p-5 text-sm text-muted">Aucune réponse enregistrée pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {replies.map((r) => (
              <article key={r.message_id} className={`rounded-xl border border-line bg-white p-5 ${r.handled ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-bold text-ink">{r.from_address}</span>
                    {r.stop && <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10.5px] font-semibold text-red-700">STOP</span>}
                  </div>
                  <span className="font-mono text-[11px] text-label">{dateTimeFr(r.received_at)}</span>
                </div>
                <p className="mt-2 text-[13px] font-semibold text-ink">{r.subject}</p>
                <p className="mt-1 whitespace-pre-line text-[13px] text-muted">{r.excerpt}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={`mailto:${r.from_address}?subject=${encodeURIComponent(`Re: ${r.subject ?? ""}`)}`} className="rounded-lg bg-accent-dark px-3 py-2 text-[12px] font-semibold text-white hover:bg-accent hover:text-white">
                    Répondre
                  </a>
                  {!r.stop && (
                    <button type="button" onClick={() => save(r.email, { status: "interesse" })} className="rounded-lg border border-line bg-white px-3 py-2 text-[12px] font-semibold text-ink hover:bg-paper">
                      Marquer intéressé
                    </button>
                  )}
                  <button type="button" onClick={() => setHandled(r.message_id, !r.handled)} className="rounded-lg border border-line bg-white px-3 py-2 text-[12px] font-semibold text-ink hover:bg-paper">
                    {r.handled ? "Remettre à traiter" : "Traitée"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => {
              setFilter(f.key);
              setPage(0);
            }}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${filter === f.key ? "bg-accent-dark text-white" : "border border-line bg-white text-muted hover:text-ink"}`}
          >
            {f.label}
            <span className={`rounded-full px-1.5 py-0.5 text-[10.5px] ${filter === f.key ? "bg-white/20" : "bg-paper"}`}>{counts[f.key] ?? 0}</span>
          </button>
        ))}
      </div>

      <input
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(0);
        }}
        placeholder="Rechercher une entreprise, une adresse, une ville ou un métier"
        className="mb-6 w-full rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink"
      />

      {loading ? (
        <p className="text-muted">Chargement…</p>
      ) : rows.length === 0 ? (
        <p className="text-muted">Aucun contact dans cette liste.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((c) => (
            <div key={c.email} className="rounded-xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold text-ink">{c.name ?? c.email}</div>
                  <div className="mt-1 font-mono text-[11px] uppercase text-label">
                    {[c.category, `${c.postcode ?? ""} ${c.city ?? ""}`.trim()].filter(Boolean).join(" · ")}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10.5px] font-semibold text-accent-dark">{c.email}</span>
                    {c.phone && <span className="text-muted">{c.phone.replace(/^'/, "")}</span>}
                    {c.website && /^https?:\/\//i.test(c.website) && (
                      <a href={c.website} target="_blank" rel="noreferrer" className="font-semibold text-accent-dark underline">Site</a>
                    )}
                  </div>
                  <div className="mt-2 text-xs text-muted">
                    {c.sent_at ? `Mail envoyé le ${dateTimeFr(c.sent_at)}` : c.status === "a_contacter" ? "Pas encore envoyé" : "Contacté"}
                    {c.replied_at && <> · A répondu le {dateTimeFr(c.replied_at)}</>}
                  </div>
                </div>
                <div className="flex w-full flex-col gap-2 sm:w-[190px]">
                  <select
                    value={c.status}
                    onChange={(e) => save(c.email, { status: e.target.value as Status })}
                    className="rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink"
                    aria-label="Statut"
                  >
                    {STATUSES.map((s) => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => remove(c)} className="text-[11.5px] font-semibold text-muted underline hover:text-red-700">
                    Supprimer
                  </button>
                </div>
              </div>
              <textarea
                defaultValue={c.notes ?? ""}
                onBlur={(e) => {
                  if (e.target.value !== (c.notes ?? "")) save(c.email, { notes: e.target.value });
                }}
                placeholder="Notes (qui, quand, ce qui a été dit)"
                rows={2}
                className="mt-3 w-full rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink placeholder:text-label"
              />
            </div>
          ))}
          {total > PAGE && (
            <div className="flex items-center justify-between text-[12.5px] font-semibold text-ink">
              <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-lg border border-line bg-white px-4 py-2 disabled:opacity-40">Précédent</button>
              <span className="text-muted">Page {page + 1} sur {Math.ceil(total / PAGE)}</span>
              <button type="button" disabled={(page + 1) * PAGE >= total} onClick={() => setPage(page + 1)} className="rounded-lg border border-line bg-white px-4 py-2 disabled:opacity-40">Suivant</button>
            </div>
          )}
        </div>
      )}
    </AdminPage>
  );
}
