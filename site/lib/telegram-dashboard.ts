import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/lib/site-content";
import { escapeHtml, tg, TelegramError, telegramConfig, type InlineKeyboard } from "@/lib/telegram";
import { isRevenueOrder } from "@/lib/revenue";
import { isScheduledAfterToday, orderScheduledAt } from "@/lib/order-schedule";

// Message épinglé en haut du chat Telegram, édité à chaque nouvelle commande
// ou appui sur « Actualiser ». Ce marqueur permet de le retrouver via getChat.
const DASHBOARD_MARKER = "Live dashboard";

const TZ = "Europe/Paris";
const WEEKDAY_IDS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const parisDate = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

const parisTime = (d: Date) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(d);

// Minuit (heure de Paris) du jour courant, en ISO UTC.
function parisMidnightISO(now = new Date()) {
  const guess = new Date(`${parisDate(now)}T00:00:00Z`);
  const offsetHours = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }).format(guess)
  );
  return new Date(guess.getTime() - offsetHours * 3_600_000).toISOString();
}

function adminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
}

const euros = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n).replace(/ | /g, " ");

/**
 * Chiffres du tableau épinglé. Les règles sont celles de l'admin, pour que les deux disent la même chose :
 * - courses et CA du jour : seulement les courses payées ou facturables (isRevenueOrder), pas les paiements ratés ;
 * - « à accepter » : statut en_attente ET payée/facturable (page Courses) ;
 * - « à dispatcher » : course acceptée, sans chauffeur, prévue aujourd'hui ou en retard (page Dispatch).
 */
export type Kpis = {
  caJour: number;
  coursesJour: number;
  livreesJour: number;
  aAccepter: number;
  aDispatcher: number;
  enRoute: number;
  aVenir: number;
  navettesADispatcher: number;
  chauffeursDispo: number;
  chauffeursEnCourse: number;
  chauffeursTotal: number;
  inscriptionsJour: number;
  messagesNonTraites: number;
  visitesJour: number;
  pagesVuesJour: number;
  parcours: Parcours | null;
  derniereCourse: { createdAt: string; pickup: string | null; dropoff: string | null } | null;
};

/** Entonnoir du formulaire de commande, en visiteurs distincts du jour (cf. migration site_events). */
export type Parcours = {
  ouverts: number;
  etape2: number;
  etape3: number;
  envois: number;
  stripe: number;
  commandes: number;
  blocages: { message: string; visiteurs: number }[];
  pages: { path: string; visiteurs: number }[];
  adresses: { enlevement: number; livraison: number };
  cookies: { acceptes: number; refuses: number };
};

type FunnelRow = { event: string; step: number | null; detail: string | null; visiteurs: number };

// Renvoie null (et non une erreur) tant que la migration site_events n'est pas appliquée :
// le tableau de bord reste affiché avec ses chiffres habituels.
async function fetchParcours(today: string): Promise<Parcours | null> {
  const { data, error } = await adminClient().rpc("site_funnel_stats", { p_date: today });
  if (error || !data) return null;
  const rows = data as FunnelRow[];

  const visiteurs = (event: string, step?: number) =>
    rows
      .filter((r) => r.event === event && (step === undefined || r.step === step))
      .reduce((max, r) => Math.max(max, r.visiteurs), 0);

  const blocages = rows
    .filter((r) => r.event === "order_error" && r.detail)
    .map((r) => ({ message: r.detail!, visiteurs: r.visiteurs }))
    .sort((a, b) => b.visiteurs - a.visiteurs)
    .slice(0, 3);

  const pages = rows
    .filter((r) => r.event === "page_view" && r.detail)
    .map((r) => ({ path: r.detail!, visiteurs: r.visiteurs }))
    .sort((a, b) => b.visiteurs - a.visiteurs)
    .slice(0, 5);

  return {
    pages,
    adresses: { enlevement: visiteurs("order_address_pickup"), livraison: visiteurs("order_address_dropoff") },
    cookies: { acceptes: visiteurs("cookies_accept"), refuses: visiteurs("cookies_refuse") },
    ouverts: visiteurs("order_open"),
    etape2: visiteurs("order_step", 2),
    etape3: visiteurs("order_step", 3),
    envois: visiteurs("order_submit"),
    stripe: visiteurs("order_checkout"),
    commandes: visiteurs("order_submitted"),
    blocages,
  };
}

/** Statuts d'une course finie (livrée ou annulée) : elle ne demande plus rien. */
const TERMINEES = ["livree", "delivered", "terminee", "annulee", "cancelled"];

/** Montant d'une course : le montant réellement débité (amount_due) s'il existe, sinon le prix estimé. */
const amountOf = (o: { amount_due?: number | string | null; price_estimate?: number | string | null }): number =>
  Number(o.amount_due) > 0 ? Number(o.amount_due) : Number(o.price_estimate ?? 0);

export async function fetchKpis(): Promise<Kpis> {
  const supabase = adminClient();
  const now = new Date();
  const startOfDay = parisMidnightISO(now);
  const today = parisDate(now);
  const todayId = WEEKDAY_IDS[new Date(`${today}T12:00:00Z`).getUTCDay()];

  const [ordersToday, actives, navettes, drivers, inscriptions, messages, visites] = await Promise.all([
    supabase
      .from("orders")
      .select("created_at, pickup_address, dropoff_address, price_estimate, amount_due, status, client_type, payment_mode, billing_status, source")
      .gte("created_at", startOfDay)
      .order("created_at", { ascending: false }),
    // Toutes les courses pas encore terminées, quelle que soit leur date de création.
    supabase
      .from("orders")
      .select("status, driver_id, scheduled_at, notes, client_type, payment_mode, billing_status, source")
      .not("status", "in", `(${TERMINEES.join(",")})`),
    supabase
      .from("navettes")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .contains("days_of_week", [todayId])
      .or(`driver_id.is.null,last_dispatch_date.is.null,last_dispatch_date.neq.${today}`),
    supabase.from("drivers").select("status"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "client")
      .gte("created_at", startOfDay),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("handled", false),
    supabase.rpc("site_visit_stats", { p_date: today }).single<{ visites: number; pages: number }>(),
  ]);

  const parcours = await fetchParcours(today);

  // Mieux vaut ne pas éditer le message que d'afficher des zéros trompeurs.
  const failed = [ordersToday, actives, navettes, drivers, inscriptions, messages, visites].find((r) => r.error);
  if (failed?.error) throw new Error(`KPI Supabase: ${failed.error.message}`);

  // Les paiements ratés ou abandonnés ne sont pas des courses.
  const rows = (ordersToday.data ?? []).filter(isRevenueOrder);
  const driverRows = drivers.data ?? [];
  const derniere = rows[0];

  const enCours = actives.data ?? [];
  const aAccepterRow = (o: (typeof enCours)[number]) => (o.status === "en_attente" || o.status === "pending");
  const aVenirRow = (o: (typeof enCours)[number]) => isScheduledAfterToday(orderScheduledAt(o));
  const accepteeRow = (o: (typeof enCours)[number]) => !aAccepterRow(o) && !aVenirRow(o);

  return {
    caJour: rows.reduce((sum, o) => sum + amountOf(o), 0),
    coursesJour: rows.length,
    livreesJour: rows.filter((o) => TERMINEES.includes(o.status) && o.status !== "annulee" && o.status !== "cancelled").length,
    aAccepter: enCours.filter((o) => aAccepterRow(o) && isRevenueOrder(o)).length,
    aDispatcher: enCours.filter((o) => accepteeRow(o) && !o.driver_id).length,
    enRoute: enCours.filter((o) => accepteeRow(o) && o.driver_id).length,
    aVenir: enCours.filter((o) => !aAccepterRow(o) && aVenirRow(o)).length,
    navettesADispatcher: navettes.count ?? 0,
    chauffeursDispo: driverRows.filter((d) => d.status === "disponible").length,
    chauffeursEnCourse: driverRows.filter((d) => d.status === "en_course").length,
    chauffeursTotal: driverRows.length,
    inscriptionsJour: inscriptions.count ?? 0,
    messagesNonTraites: messages.count ?? 0,
    visitesJour: visites.data?.visites ?? 0,
    pagesVuesJour: visites.data?.pages ?? 0,
    parcours,
    derniereCourse: derniere
      ? { createdAt: derniere.created_at, pickup: derniere.pickup_address, dropoff: derniere.dropoff_address }
      : null,
  };
}

/** « 1 course », « 3 courses ». */
const nb = (n: number, mot: string, pluriel = `${mot}s`) => `${n} ${n > 1 ? pluriel : mot}`;

/**
 * Lecture en 3 secondes : ce qui demande une action d'abord, puis les chiffres du jour.
 * Une ligne à zéro n'est pas affichée, sauf les chiffres de base (CA, courses).
 */
export function renderDashboard(k: Kpis, now = new Date()) {
  const aFaire: string[] = [];
  if (k.aDispatcher) aFaire.push(`🚚 <b>${nb(k.aDispatcher, "course")} à dispatcher</b> : pas encore de chauffeur`);
  if (k.navettesADispatcher) aFaire.push(`🔁 <b>${nb(k.navettesADispatcher, "navette")} à dispatcher</b> aujourd'hui`);
  if (k.aAccepter) aFaire.push(`✋ <b>${nb(k.aAccepter, "course")} à accepter</b>`);
  if (k.messagesNonTraites) aFaire.push(`✉️ <b>${nb(k.messagesNonTraites, "message")} sans réponse</b>`);

  // 1re ligne = ce que Telegram affiche dans la barre épinglée en haut du chat.
  const urgences = [
    k.aDispatcher + k.navettesADispatcher && `${k.aDispatcher + k.navettesADispatcher} à dispatcher`,
    k.aAccepter && `${k.aAccepter} à accepter`,
  ].filter(Boolean);
  const resume = `💶 ${euros(k.caJour)} · 📦 ${nb(k.coursesJour, "course")}`;
  const entete = urgences.length ? `🚨 ${urgences.join(" · ")} · ${resume}` : `✅ ${resume}`;

  const jour = [`Chiffre d'affaires : <b>${euros(k.caJour)}</b>`, `Courses : <b>${k.coursesJour}</b>${k.livreesJour ? ` (dont ${k.livreesJour} livrée${k.livreesJour > 1 ? "s" : ""})` : ""}`];
  if (k.enRoute) jour.push(`En route en ce moment : <b>${k.enRoute}</b>`);
  if (k.aVenir) jour.push(`Programmées pour les jours suivants : <b>${k.aVenir}</b>`);
  if (k.inscriptionsJour) jour.push(`Nouveaux clients : <b>${k.inscriptionsJour}</b>`);

  const c = k.derniereCourse;
  return [
    entete,
    "",
    `📊 <b>${DASHBOARD_MARKER.toUpperCase()}</b> · mis à jour à ${parisTime(now)}`,
    "",
    ...(aFaire.length ? ["🚨 <b>À FAIRE</b>", ...aFaire] : ["✅ <b>Rien à faire</b> : aucune course en attente"]),
    "",
    "📦 <b>AUJOURD'HUI</b>",
    ...jour,
    c ? `Dernière : ${parisTime(new Date(c.createdAt))} · ${escapeHtml(c.pickup ?? "?")} → ${escapeHtml(c.dropoff ?? "?")}` : "",
    "",
    "🧑‍✈️ <b>CHAUFFEURS</b>",
    k.chauffeursTotal
      ? `${nb(k.chauffeursDispo, "libre")} · ${k.chauffeursEnCourse} en course · ${k.chauffeursTotal} au total`
      : "Aucun chauffeur enregistré",
    "",
    ...renderSite(k),
  ]
    .filter((ligne, i, tout) => ligne !== "" || (i > 0 && tout[i - 1] !== ""))
    .join("\n")
    .trim();
}

function renderSite(k: Kpis): string[] {
  const p = k.parcours;
  const lignes = ["🌐 <b>SITE</b>", `Visiteurs : <b>${k.visitesJour}</b> · pages vues : ${k.pagesVuesJour}`];
  if (!p) return lignes;
  if (p.pages.length) {
    lignes.push(`Pages les plus vues : ${p.pages.slice(0, 3).map((g) => `${escapeHtml(g.path)} (${g.visiteurs})`).join(" · ")}`);
  }
  if (p.cookies.acceptes + p.cookies.refuses > 0) {
    lignes.push(`Cookies : ${p.cookies.acceptes} accepté${p.cookies.acceptes > 1 ? "s" : ""} · ${p.cookies.refuses} refusé${p.cookies.refuses > 1 ? "s" : ""}`);
  }
  if (p.ouverts > 0) {
    lignes.push(`Formulaire de commande : ${p.ouverts} ouvert${p.ouverts > 1 ? "s" : ""} → ${p.etape3} à l'étape 3 → ${p.envois} envoyé${p.envois > 1 ? "s" : ""}`);
  }
  if (p.blocages.length) {
    lignes.push(`⚠️ Bloqués par : ${p.blocages.map((b) => `${escapeHtml(b.message)} (${b.visiteurs})`).join(" · ")}`);
  }
  return lignes;
}

const KEYBOARD: InlineKeyboard = {
  inline_keyboard: [
    [
      { text: "🔄 Actualiser", callback_data: "dashboard:refresh" },
      { text: "📊 Ouvrir l'admin", url: `${SITE_URL}/admin` },
    ],
  ],
};

async function findPinnedDashboard(chatId: string, botId: number) {
  const chat = await tg<{ pinned_message?: { message_id: number; text?: string; from?: { id: number } } }>(
    "getChat",
    { chat_id: chatId }
  );
  const pinned = chat.pinned_message;
  return pinned && pinned.from?.id === botId && pinned.text?.toLowerCase().includes(DASHBOARD_MARKER.toLowerCase()) ? pinned.message_id : null;
}

/**
 * Met à jour le tableau de bord épinglé (ou le crée et l'épingle s'il n'existe pas).
 * `forceNew` renvoie un nouveau message en bas du chat et l'épingle à la place de l'ancien.
 */
export async function refreshPinnedDashboard({ forceNew = false, kpis: given }: { forceNew?: boolean; kpis?: Kpis } = {}) {
  const config = telegramConfig();
  if (!config) return { ok: false as const, reason: "missing-config" };

  const kpis = given ?? (await fetchKpis());
  const text = renderDashboard(kpis);
  const botId = Number(config.token.split(":")[0]);
  const existingId = await findPinnedDashboard(config.chatId, botId);

  if (existingId && !forceNew) {
    try {
      await tg("editMessageText", {
        chat_id: config.chatId,
        message_id: existingId,
        text,
        parse_mode: "HTML",
        reply_markup: KEYBOARD,
      });
    } catch (err) {
      // Contenu identique (même minute, mêmes chiffres) : rien à faire.
      if (!(err instanceof TelegramError && err.description.includes("message is not modified"))) throw err;
    }
    return { ok: true as const, messageId: existingId, created: false, kpis };
  }

  const sent = await tg<{ message_id: number }>("sendMessage", {
    chat_id: config.chatId,
    text,
    parse_mode: "HTML",
    reply_markup: KEYBOARD,
    disable_notification: true,
  });
  if (existingId) {
    // L'ancien tableau disparaît : il n'en reste qu'un, toujours en bas du chat.
    await tg("deleteMessage", { chat_id: config.chatId, message_id: existingId }).catch(() =>
      tg("unpinChatMessage", { chat_id: config.chatId, message_id: existingId }).catch(() => {})
    );
  }
  await tg("pinChatMessage", { chat_id: config.chatId, message_id: sent.message_id, disable_notification: true });
  return { ok: true as const, messageId: sent.message_id, created: true, kpis };
}

/** Notification d'une ligne (fait sonner le téléphone sans noyer le tableau épinglé). */
export function renderAlerteCourse(k: Kpis) {
  const c = k.derniereCourse;
  if (!c) return "🚗 <b>Nouvelle course</b>";
  return `🚗 <b>Nouvelle course</b> · ${escapeHtml(c.pickup ?? "?")} → ${escapeHtml(c.dropoff ?? "?")}`;
}

/**
 * Alerte Telegram d'une course payée (particuliers : on ne sonne qu'une fois le paiement validé).
 * Appelée depuis le webhook Stripe.
 */
export async function notifyPaidOrder(trackingCode: string) {
  const config = telegramConfig();
  if (!config) return;

  const { data: order } = await adminClient()
    .from("orders")
    .select("pickup_address, dropoff_address, price_estimate, amount_due")
    .eq("tracking_code", trackingCode)
    .maybeSingle();

  const trajet = order ? `${escapeHtml(order.pickup_address ?? "?")} → ${escapeHtml(order.dropoff_address ?? "?")}` : escapeHtml(trackingCode);
  const prix = order && amountOf(order) ? ` · ${euros(amountOf(order))}` : "";
  await tg("sendMessage", {
    chat_id: config.chatId,
    text: `🚗 <b>Nouvelle course payée</b> · ${trajet}${prix}`,
    parse_mode: "HTML",
  });
  await refreshPinnedDashboard({ forceNew: true });
}

/** Alerte quand le paiement d'une commande a échoué ou a été abandonné. */
export async function notifyFailedPayment(trackingCode: string, reason: string) {
  const config = telegramConfig();
  if (!config) return;

  const { data: order } = await adminClient()
    .from("orders")
    .select("pickup_address, dropoff_address, price_estimate, amount_due, contact_name, contact_phone")
    .eq("tracking_code", trackingCode)
    .maybeSingle();

  const trajet = order ? `${escapeHtml(order.pickup_address ?? "?")} → ${escapeHtml(order.dropoff_address ?? "?")}` : escapeHtml(trackingCode);
  const prix = order && amountOf(order) ? ` · ${euros(amountOf(order))}` : "";
  const client = order?.contact_name ? `\nClient : ${escapeHtml(order.contact_name)}${order.contact_phone ? ` · ${escapeHtml(order.contact_phone)}` : ""}` : "";
  await tg("sendMessage", {
    chat_id: config.chatId,
    text: `⚠️ <b>Paiement non réussi</b> · <code>${escapeHtml(trackingCode)}</code> · ${trajet}${prix}${client}\nMotif : ${escapeHtml(reason)}`,
    parse_mode: "HTML",
  });
}

/** Liste des courses du jour, pour la commande /courses_jour. */
export async function renderCoursesDuJour() {
  const { data } = await adminClient()
    .from("orders")
    .select("tracking_code, pickup_address, dropoff_address, status, price_estimate, amount_due, created_at")
    .gte("created_at", parisMidnightISO())
    .order("created_at", { ascending: false })
    .limit(15);

  if (!data?.length) return "📦 <b>Courses du jour</b>\n\nAucune course aujourd'hui.";

  const lignes = data.map(
    (o) =>
      `• <b>${parisTime(new Date(o.created_at))}</b> · <code>${escapeHtml(o.tracking_code ?? "-")}</code> · ${escapeHtml(o.status)}` +
      `${amountOf(o) ? ` · ${euros(amountOf(o))}` : ""}\n` +
      `   ${escapeHtml(o.pickup_address ?? "?")} → ${escapeHtml(o.dropoff_address ?? "?")}`
  );
  return `📦 <b>Courses du jour</b> (${data.length})\n\n${lignes.join("\n")}`;
}

/** État des chauffeurs, pour la commande /chauffeurs. */
export async function renderChauffeurs() {
  const { data } = await adminClient().from("drivers").select("name, status, vehicle").order("name");
  if (!data?.length) return "🚚 <b>Chauffeurs</b>\n\nAucun chauffeur enregistré.";

  const dot: Record<string, string> = { disponible: "🟢", en_course: "🟠", hors_service: "⚫" };
  const lignes = data.map(
    (d) => `${dot[d.status] ?? "⚪"} ${escapeHtml(d.name)}${d.vehicle ? ` · ${escapeHtml(d.vehicle)}` : ""}`
  );
  return `🚚 <b>Chauffeurs</b>\n\n${lignes.join("\n")}`;
}
