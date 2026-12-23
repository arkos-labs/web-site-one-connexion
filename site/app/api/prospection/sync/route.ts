import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { adminSupabase } from "@/lib/admin-auth";

// Réception des données de prospection poussées par le Raspberry (kit-raspberry/rapport.py).
// Protégée par le jeton PROSPECTION_SYNC_TOKEN (variable Vercel), jamais écrit dans le dépôt.
// Rejouable sans risque : un même contact, envoi ou message n'est enregistré qu'une fois.
const MAX_ITEMS = 500;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Item = Record<string, unknown>;

const digest = (s: string) => createHash("sha256").update(s).digest();
const text = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const address = (v: unknown) => {
  const s = text(v, 254)?.toLowerCase();
  return s && EMAIL_RE.test(s) ? s : null;
};
const instant = (v: unknown) => {
  const d = new Date(typeof v === "string" ? v : NaN);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};
const list = (v: unknown): Item[] =>
  Array.isArray(v) ? v.slice(0, MAX_ITEMS).filter((x): x is Item => !!x && typeof x === "object") : [];

const contactRow = (c: Item, email: string) => ({
  email,
  name: text(c.nom, 200),
  category: text(c.secteur, 100),
  phone: text(c.telephone, 40),
  website: text(c.site, 300),
  postcode: text(c.code_postal, 10),
  city: text(c.ville, 100),
});

export async function POST(req: Request) {
  const token = process.env.PROSPECTION_SYNC_TOKEN;
  const given = req.headers.get("authorization") ?? "";
  if (!token || token.length < 32 || !timingSafeEqual(digest(given), digest(`Bearer ${token}`))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await req.json().catch(() => null)) as Item | null;
  if (!payload) return NextResponse.json({ error: "JSON invalide." }, { status: 400 });

  const supabase = adminSupabase();
  const fail = (message: string) => {
    console.error("prospection sync failed", message);
    return NextResponse.json({ error: "Enregistrement impossible." }, { status: 500 });
  };

  const contacts = list(payload.contacts);
  const envois = list(payload.envois);
  const replies = list(payload.reponses);

  // 1. Les contacts inconnus sont créés ; un contact déjà présent n'est pas écrasé.
  const rows = new Map<string, ReturnType<typeof contactRow>>();
  for (const c of [...contacts, ...envois, ...replies]) {
    const email = address(c.email);
    if (email && !rows.has(email)) rows.set(email, contactRow(c, email));
  }
  if (rows.size) {
    const { error } = await supabase
      .from("prospect_contacts")
      .upsert([...rows.values()], { onConflict: "email", ignoreDuplicates: true });
    if (error) return fail(error.message);
  }

  // 2. Envois : date d'envoi, et « contacté » seulement si la fiche était encore « à contacter ».
  for (const e of envois) {
    const email = address(e.email);
    if (!email) continue;
    const sentAt = instant(e.date);
    if (sentAt) {
      const { error } = await supabase.from("prospect_contacts").update({ sent_at: sentAt }).eq("email", email).is("sent_at", null);
      if (error) return fail(error.message);
    }
    const { error } = await supabase.from("prospect_contacts").update({ status: "contacte" }).eq("email", email).eq("status", "a_contacter");
    if (error) return fail(error.message);
  }

  // 3. Réponses : une ligne par message ; un « STOP » passe la fiche en « pas intéressé ».
  let newReplies = 0;
  for (const r of replies) {
    const email = address(r.email);
    const id = text(r.message_id, 300);
    const receivedAt = instant(r.date);
    if (!email || !id || !receivedAt) continue;
    const stop = r.stop === true;
    const { data, error } = await supabase
      .from("prospect_replies")
      .upsert(
        { message_id: id, email, from_address: address(r.expediteur) ?? email, received_at: receivedAt, subject: text(r.objet, 300), excerpt: text(r.extrait, 1500), stop },
        { onConflict: "message_id", ignoreDuplicates: true },
      )
      .select("message_id");
    if (error) return fail(error.message);
    if (!data?.length) continue;
    newReplies++;
    const { error: seenError } = await supabase
      .from("prospect_contacts")
      .update(stop ? { replied_at: receivedAt, status: "pas_interesse" } : { replied_at: receivedAt })
      .eq("email", email);
    if (seenError) return fail(seenError.message);
  }

  return NextResponse.json({ ok: true, contacts: rows.size, envois: envois.length, nouvelles_reponses: newReplies });
}
