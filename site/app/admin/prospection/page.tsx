"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AdminPage } from "@/components/dashboard/ui";
import { SECTORS } from "@/lib/prospection/sirene";

type Status = "a_contacter" | "contacte" | "interesse" | "pas_interesse" | "client";

type Prospect = {
  id: string;
  name: string;
  city: string | null;
  postcode: string | null;
  department: string | null;
  sector: string;
  siret: string;
  need: string | null;
  status: Status;
  notes: string | null;
  batch_week: string;
  contacted_at: string | null;
  website: string | null;
  email: string | null;
  mail_status: "aucun" | "brouillon" | "envoye" | "pas_d_email";
  mail_subject: string | null;
  mail_body: string | null;
  sent_at: string | null;
  send_at: string | null;
};

const STATUSES: { key: Status | "all"; label: string }[] = [
  { key: "a_contacter", label: "À contacter" },
  { key: "contacte", label: "Contactés" },
  { key: "interesse", label: "Intéressés" },
  { key: "client", label: "Clients" },
  { key: "pas_interesse", label: "Pas intéressés" },
  { key: "all", label: "Tous" },
];

const sectorLabel = (key: string) => SECTORS.find((s) => s.key === key)?.label ?? key;
const dateFr = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "—");
const dateTimeFr = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" }) : "—";
// Valeur par défaut du champ d'heure : demain 9 h (heure locale), au format attendu par <input type="datetime-local">.
const defaultSendAt = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T09:00`;
};

export default function AdminProspectionPage() {
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState<Prospect[]>([]);
  const [status, setStatus] = useState<Status | "all">("a_contacter");
  const [sector, setSector] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    supabase
      .from("prospect_targets")
      .select("id, name, city, postcode, department, sector, siret, need, status, notes, batch_week, contacted_at, website, email, mail_status, mail_subject, mail_body, sent_at, send_at")
      .order("batch_week", { ascending: false })
      .order("name")
      .limit(1000)
      .then(({ data, error }: { data: Prospect[] | null; error: { message: string } | null }) => {
        if (!live) return;
        if (error) setError(error.message);
        setRows(data ?? []);
        setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [supabase]);

  const [openMail, setOpenMail] = useState<string | null>(null);

  function onSent(id: string, to: string, subject: string) {
    const now = new Date().toISOString();
    setRows((rs) =>
      rs.map((r) =>
        r.id === id
          ? {
              ...r,
              status: r.status === "a_contacter" ? "contacte" : r.status,
              contacted_at: now,
              notes: [r.notes, `E-mail envoyé à ${to} : « ${subject} »`].filter(Boolean).join("\n"),
            }
          : r,
      ),
    );
    setOpenMail(null);
  }

  async function update(id: string, patch: Partial<Prospect>) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    const { error } = await supabase.from("prospect_targets").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) setError(error.message);
  }

  function markContacted(p: Prospect) {
    update(p.id, { status: "contacte", contacted_at: new Date().toISOString() });
  }

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows.length };
    for (const r of rows) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, [rows]);

  const latestBatch = rows.reduce<string | null>((max, r) => (r.batch_week && (!max || r.batch_week > max) ? r.batch_week : max), null);

  const visible = rows.filter(
    (r) =>
      (status === "all" || r.status === status) &&
      (sector === "all" || r.sector === sector) &&
      (!search || `${r.name} ${r.city ?? ""}`.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <AdminPage
      eyebrow="Prospection · Développement commercial"
      title="Entreprises à démarcher"
      actions={
        latestBatch ? (
          <span className="flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white">
            Liste du {dateFr(latestBatch)}
          </span>
        ) : undefined
      }
      subtitle="Chaque lundi, 10 nouvelles entreprises par secteur. Une entreprise n'apparaît qu'une fois : ici, on voit qui a été démarché."
    >
      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setStatus(s.key)}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${status === s.key ? "bg-accent-dark text-white" : "border border-line bg-white text-muted hover:text-ink"}`}
          >
            {s.label}
            <span className={`rounded-full px-1.5 py-0.5 text-[10.5px] ${status === s.key ? "bg-white/20" : "bg-paper"}`}>{counts[s.key] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        <select value={sector} onChange={(e) => setSector(e.target.value)} className="rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink">
          <option value="all">Tous les secteurs</option>
          {SECTORS.map((s) => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher une entreprise ou une ville"
          className="min-w-[220px] flex-1 rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink"
        />
      </div>

      {loading ? (
        <p className="text-muted">Chargement…</p>
      ) : visible.length === 0 ? (
        <p className="text-muted">Aucune entreprise dans cette liste. La prochaine liste arrive lundi.</p>
      ) : (
        <div className="space-y-3">
          {visible.map((p) => (
            <div key={p.id} className="rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-bold uppercase text-ink">{p.name}</span>
    <span className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${
      p.mail_status === "envoye" ? "bg-green-50 text-green-700"
      : p.mail_status === "brouillon" ? "bg-amber-50 text-amber-800"
      : "bg-paper text-muted"}`}>
      {p.mail_status === "envoye" ? `Envoyé le ${dateFr(p.sent_at)}`
        : p.mail_status === "brouillon" ? `Programmé le ${dateTimeFr(p.send_at)}`
        : p.mail_status === "pas_d_email" ? "Sans adresse : à traiter à la main"
        : "Non préparé"}
    </span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-label uppercase">
                    {p.postcode} {p.city} · {sectorLabel(p.sector)} · SIRET {p.siret}
                  </div>
                  {p.need && <p className="mt-2 text-[13px] font-medium text-ink">{p.need}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    {p.website && (
                      <a href={p.website} target="_blank" rel="noreferrer" className="font-semibold text-accent-dark underline">
                        Site
                      </a>
                    )}
                    {p.email ? <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10.5px] font-semibold text-accent-dark">{p.email}</span> : <span className="text-muted">Adresse générique non trouvée</span>}
                  </div>
                  {p.mail_status === "brouillon" && p.mail_body && (
                    <details className="mt-2 text-sm">
                      <summary className="cursor-pointer font-semibold text-ink">Voir le mail prévu</summary>
                      <p className="mt-2 font-semibold">Objet : {p.mail_subject}</p>
                      <p className="mt-1 whitespace-pre-line text-muted">{p.mail_body}</p>
                    </details>
                  )}
                  <div className="mt-2 text-xs text-muted">
                    Liste du {dateFr(p.batch_week)}
                    {p.contacted_at && <> · Démarché le {dateFr(p.contacted_at)}</>}
                  </div>
                </div>
                <div className="flex w-full flex-col gap-2 sm:w-[190px]">
                  <button
                    type="button"
                    onClick={() => setOpenMail(openMail === p.id ? null : p.id)}
                    className="rounded-lg border border-line bg-white px-3 py-2 text-[12px] font-semibold text-ink hover:bg-paper"
                  >
                    {openMail === p.id ? "Fermer" : "Envoyer un e-mail"}
                  </button>
                  {p.status === "a_contacter" && (
                    <button type="button" onClick={() => markContacted(p)} className="rounded-lg bg-accent-dark px-3 py-2 text-[12px] font-semibold text-white hover:bg-accent hover:text-white">
                      Marquer démarché
                    </button>
                  )}
                  <select
                    value={p.status}
                    onChange={(e) => update(p.id, { status: e.target.value as Status })}
                    className="rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink"
                    aria-label="Statut"
                  >
                    {STATUSES.filter((s) => s.key !== "all").map((s) => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              {openMail === p.id && (
                <MailForm
                  prospect={p}
                  onSent={(to, subject) => onSent(p.id, to, subject)}
                  onScheduled={(patch) => {
                    update(p.id, patch);
                    setOpenMail(null);
                  }}
                />
              )}
              <textarea
                defaultValue={p.notes ?? ""}
                onBlur={(e) => {
                  if (e.target.value !== (p.notes ?? "")) update(p.id, { notes: e.target.value });
                }}
                placeholder="Notes (qui, quand, ce qui a été dit)"
                rows={2}
                className="mt-3 w-full rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink placeholder:text-label"
              />
            </div>
          ))}
        </div>
      )}
    </AdminPage>
  );
}

function MailForm({
  prospect,
  onSent,
  onScheduled,
}: {
  prospect: Prospect;
  onSent: (to: string, subject: string) => void;
  onScheduled: (patch: Partial<Prospect>) => void;
}) {
  const [to, setTo] = useState(prospect.email ?? "");
  const [sendAt, setSendAt] = useState(defaultSendAt);
  const [contact, setContact] = useState("");
  const [subject, setSubject] = useState(`${prospect.name} : une course dédiée à ${prospect.city ?? "Paris"}`);
  const [body, setBody] = useState(
    `${prospect.need ?? ""}

Un coursier dédié peut venir chercher votre envoi et le remettre en main propre, avec preuve de remise.

Nous pouvons aussi mettre en place une navette à heure fixe, avec un compte entreprise. Répondez à ce mail et nous vous rappelons.`,
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function schedule() {
    const when = new Date(sendAt);
    if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now()) {
      setError("Choisissez une heure d'envoi dans le futur.");
      return;
    }
    setError(null);
    onScheduled({
      email: to.trim(),
      mail_subject: subject.trim(),
      mail_body: body,
      mail_status: "brouillon",
      send_at: when.toISOString(),
    });
  }

  async function send() {
    setSending(true);
    setError(null);
    const res = await fetch("/api/admin/prospects/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: prospect.id, to, subject, body, contact }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setSending(false);
    if (!res.ok) {
      setError(data.error ?? "L'envoi a échoué.");
      return;
    }
    onSent(to.trim(), subject.trim());
  }

  return (
    <div className="mt-4 space-y-2 rounded-lg border border-line bg-paper p-4">
      <input
        value={to}
        onChange={(e) => setTo(e.target.value)}
        placeholder="Adresse e-mail de l'entreprise (ex. contact@...)"
        className="w-full rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink"
      />
      <input
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        placeholder="Civilité et nom du contact (facultatif, ex. Madame Duval)"
        className="w-full rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink"
      />
      <input
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        className="w-full rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={8}
        className="w-full rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink"
      />
      <p className="text-xs text-muted">
        Le bouton « Commander une course », la signature et la mention de désinscription sont ajoutés automatiquement.
      </p>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-[12px] font-semibold text-ink" htmlFor={`send-at-${prospect.id}`}>Envoyer le</label>
        <input
          id={`send-at-${prospect.id}`}
          type="datetime-local"
          value={sendAt}
          onChange={(e) => setSendAt(e.target.value)}
          className="rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink"
        />
        <button
          type="button"
          onClick={schedule}
          disabled={!to.trim() || !subject.trim() || !body.trim() || !sendAt}
          className="rounded-lg border border-line bg-white px-4 py-2 text-[12px] font-semibold text-ink hover:bg-paper disabled:opacity-40"
        >
          Programmer l&apos;envoi
        </button>
        <button
          type="button"
          onClick={send}
          disabled={sending || !to.trim() || !subject.trim() || !body.trim()}
          className="rounded-lg bg-accent-dark px-4 py-2 text-[12px] font-semibold text-white hover:bg-accent hover:text-white disabled:opacity-40"
        >
          {sending ? "Envoi…" : "Envoyer maintenant"}
        </button>
      </div>
    </div>
  );
}
