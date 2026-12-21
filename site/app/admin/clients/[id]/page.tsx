"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatEur, htOf, normalizeOrderPriceTTC, orderAmountTTC } from "@/lib/price-display";
import { AdminPage, ErrorState, LoadingState } from "@/components/dashboard/ui";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Euro,
  FileText,
  MapPin,
  Phone,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

type Profile = {
  id: string;
  full_name: string | null;
  company: string | null;
  phone: string | null;
  created_at: string;
  siret: string | null;
  vat_number: string | null;
  billing_address: string | null;
  billing_street: string | null;
  billing_postal_code: string | null;
  billing_city: string | null;
  email: string | null;
  guest: boolean;
};

type OrderRow = {
  id: string;
  tracking_code: string | null;
  pickup_address: string;
  dropoff_address: string;
  status: string;
  price_estimate: number | null;
  created_at: string;
  driver_id: string | null;
  client_type?: string | null;
  billing_status: string | null;
  amount_due: number | null;
  payment_due_date: string | null;
  paid_at: string | null;
  delivered_at: string | null;
  stripe_invoice_id: string | null;
};

/** Paiement d'une course, lu sur orders.billing_status (facture Stripe par course). */
type PaymentTone = "green" | "blue" | "orange" | "red" | "amber";
const PAYMENT_TONE: Record<PaymentTone, string> = {
  green: "bg-green-50 text-green-700",
  blue: "bg-blue-50 text-blue-700",
  orange: "bg-orange-50 text-orange-700",
  red: "bg-red-50 text-red-700",
  amber: "bg-amber-50 text-amber-800",
};
const shortDate = (d: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(d));

function paymentOf(o: OrderRow): { label: string; tone: PaymentTone; paid: boolean; due: boolean } | null {
  switch (o.billing_status) {
    case "paye":
      return { label: o.paid_at ? `Payée le ${shortDate(o.paid_at)}` : "Payée", tone: "green", paid: true, due: false };
    case "rembourse":
      return { label: "Remboursée", tone: "blue", paid: false, due: false };
    case "a_regler":
    case "virement_attendu":
      return { label: o.payment_due_date ? `À régler avant le ${shortDate(o.payment_due_date)}` : "À régler", tone: "orange", paid: false, due: true };
    case "a_debiter":
      return { label: o.payment_due_date ? `Prélèvement le ${shortDate(o.payment_due_date)}` : "Prélèvement prévu", tone: "blue", paid: false, due: true };
    case "prelevement_en_cours":
      return { label: "Prélèvement en cours", tone: "blue", paid: false, due: true };
    case "en_retard":
      return { label: "En retard", tone: "red", paid: false, due: true };
    case "echec":
      return { label: "Paiement échoué", tone: "red", paid: false, due: true };
    case "annule":
      return null;
    default:
      // Course livrée sans facture : rien n'a été demandé au client.
      return DELIVERED.includes(o.status) ? { label: "Non facturée", tone: "amber", paid: false, due: false } : null;
  }
}

type NavetteRow = {
  id: string;
  name: string;
  pickup_address: string;
  dropoff_address: string;
  days_str: string | null;
  status: string;
  estimated_price: number | null;
};

type AddressRow = {
  id: string;
  label: string;
  address: string;
  is_default: boolean | null;
  contact_name: string | null;
  contact_phone: string | null;
};

type Invoice = {
  id: string;
  number: string;
  monthLabel: string;
  courses: number;
  orderIds: string[];
  amount: number;
  status: string;
  url: string | null;
  pdf: string | null;
  dueDate: string | null;
};

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "-";
}

const ORDER_STATUS_LABEL: Record<string, string> = {
  en_attente: "En attente",
  pending: "En attente",
  confirmee: "Confirmée",
  assigned: "Assignée",
  driver_accepted: "Acceptée",
  en_cours: "En cours",
  in_progress: "En cours",
  picked_up: "Colis enlevé",
  livree: "Livrée",
  delivered: "Livrée",
  annulee: "Annulée",
  cancelled: "Annulée",
};

const DELIVERED = ["livree", "delivered"];
const CANCELLED = ["annulee", "cancelled"];

export default function AdminClientDetailPage() {
  const supabase = createClient();
  const params = useParams();
  const clientId = decodeURIComponent(params.id as string);
  const guestEmail = clientId.startsWith("guest:") ? clientId.slice("guest:".length) : null;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [navettes, setNavettes] = useState<NavetteRow[]>([]);
  const [addresses, setAddresses] = useState<AddressRow[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    // Client de la page publique : pas de compte, on reconstitue la fiche depuis ses commandes.
    if (guestEmail) {
      const { data: rows } = await supabase
        .from("orders")
        .select("id, tracking_code, pickup_address, dropoff_address, status, price_estimate, created_at, driver_id, client_type, contact_name, contact_phone, billing_status, amount_due, payment_due_date, paid_at, delivered_at, stripe_invoice_id")
        .is("user_id", null)
        .ilike("contact_email", guestEmail.replace(/[\\%_]/g, "\\$&"))
        .order("created_at", { ascending: false });

      if (!rows || rows.length === 0) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const pro = rows.some((r) => r.client_type === "entreprise");
      const name = rows[0].contact_name || null;
      setProfile({
        id: clientId,
        full_name: pro ? null : name,
        company: pro ? name : null,
        phone: rows[0].contact_phone || null,
        created_at: rows[rows.length - 1].created_at,
        siret: null,
        vat_number: null,
        billing_address: null,
        billing_street: null,
        billing_postal_code: null,
        billing_city: null,
        email: guestEmail,
        guest: true,
      });
      setOrders(rows);
      setNavettes([]);
      setAddresses([]);
      setLoading(false);
      return;
    }

    const [{ data: p }, { data: c }, { data: o }, { data: n }, { data: a }, { data: inv }] = await Promise.all([
      supabase.from("profiles").select("id, full_name, phone, created_at").eq("id", clientId).eq("role", "client").maybeSingle(),
      supabase.from("clients").select("company_name, siret, tax_id, billing_address, billing_postal_code, billing_city, contact_email").eq("id", clientId).maybeSingle(),
      supabase
        .from("orders")
        .select("id, tracking_code, pickup_address, dropoff_address, status, price_estimate, created_at, driver_id, client_type, billing_status, amount_due, payment_due_date, paid_at, delivered_at, stripe_invoice_id")
        .eq("user_id", clientId)
        .order("created_at", { ascending: false }),
      supabase
        .from("navettes")
        .select("id, name, pickup_address, dropoff_address, days_str, status, estimated_price")
        .eq("user_id", clientId)
        .order("created_at", { ascending: false }),
      supabase.from("addresses").select("id, label, address, is_default, contact_name, contact_phone").eq("user_id", clientId),
      supabase
        .from("invoices")
        .select("id, invoice_number, billing_period_start, status, total_amount, hosted_invoice_url, pdf_url, due_date, invoice_items(order_id)")
        .eq("client_id", clientId)
        .order("billing_period_start", { ascending: false }),
    ]);

    if (!p) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const billing = [c?.billing_address, [c?.billing_postal_code, c?.billing_city].filter(Boolean).join(" ")]
      .filter((part) => part && part !== "À remplir")
      .join(", ");

    setProfile({
      ...p,
      company: c?.company_name || null,
      siret: c?.siret || null,
      vat_number: c?.tax_id || null,
      billing_address: billing || null,
      billing_street: c?.billing_address || null,
      billing_postal_code: c?.billing_postal_code || null,
      billing_city: c?.billing_city || null,
      email: c?.contact_email || null,
      guest: false,
    });
    setOrders(o ?? []);
    setNavettes(n ?? []);
    setAddresses(a ?? []);
    setInvoices(
      (inv ?? []).map((r: any) => ({
        id: r.id,
        number: r.invoice_number,
        monthLabel: new Date(r.billing_period_start).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }),
        courses: r.invoice_items?.length ?? 0,
        orderIds: (r.invoice_items ?? []).map((it: any) => it.order_id),
        amount: Number(r.total_amount),
        status: r.status,
        url: r.hosted_invoice_url,
        pdf: r.pdf_url,
        dueDate: r.due_date ?? null,
      }))
    );
    setLoading(false);
  }, [supabase, clientId, guestEmail]);

  useEffect(() => {
    load();
  }, [load]);

  // Factures Stripe des courses : lien vers la page de la facture et son PDF (même route que le client).
  const [stripeInvoices, setStripeInvoices] = useState<Record<string, { number: string | null; url: string | null; pdf: string | null }>>({});
  useEffect(() => {
    const withInvoice = orders.filter((o) => o.stripe_invoice_id && !CANCELLED.includes(o.status));
    if (!withInvoice.length) return;
    let cancelled = false;
    Promise.all(
      withInvoice.map((o) =>
        fetch("/api/orders/invoice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: o.id }) })
          .then((r) => r.json())
          .then((d) => [o.id, d?.invoice ?? null] as const)
          .catch(() => [o.id, null] as const)
      )
    ).then((entries) => {
      if (!cancelled) setStripeInvoices(Object.fromEntries(entries.filter(([, inv]) => inv)));
    });
    return () => { cancelled = true; };
  }, [orders]);

  // Carte ou RIB enregistré pour le prélèvement (lu chez Stripe).
  const [payMethod, setPayMethod] = useState<{ method?: { type: string; label: string; detail: string | null } | null; expired?: boolean; error?: string } | null>(null);
  const hasAccount = !!profile && !profile.guest;
  useEffect(() => {
    if (!hasAccount) return;
    let cancelled = false;
    fetch(`/api/admin/payment-method?clientId=${clientId}`)
      .then((r) => r.json())
      .catch(() => ({ error: "Vérification impossible." }))
      .then((d) => { if (!cancelled) setPayMethod(d); });
    return () => { cancelled = true; };
  }, [hasAccount, clientId]);

  const revenue = orders.filter((o) => !CANCELLED.includes(o.status)).reduce((sum, o) => sum + (orderAmountTTC(o) ?? 0), 0);
  const activeOrders = orders.filter((o) => ![...DELIVERED, ...CANCELLED].includes(o.status));
  // À régler : factures déjà émises. À facturer : factures du mois encore ouvertes (émises le 1er du mois suivant).
  // Factures par course (Stripe), avec leur paiement.
  // Une course comprise dans une facture mensuelle est déjà facturée : elle apparaît dans cette facture.
  const inMonthlyInvoice = new Set(invoices.flatMap((i) => i.orderIds));
  const orderBills = orders
    .filter((o) => o.billing_status || !inMonthlyInvoice.has(o.id))
    .map((o) => ({ order: o, payment: paymentOf(o), amount: Number(orderAmountTTC(o) ?? 0) }))
    .filter((b): b is { order: OrderRow; payment: NonNullable<ReturnType<typeof paymentOf>>; amount: number } => b.payment !== null);
  const orderDueTotal = orderBills.filter((b) => b.payment.due).reduce((sum, b) => sum + b.amount, 0);
  const paidTotal =
    orderBills.filter((b) => b.payment.paid).reduce((sum, b) => sum + b.amount, 0) +
    invoices.filter((i) => i.status === "payee").reduce((sum, i) => sum + i.amount, 0);
  const unpaidTotal = orderDueTotal + invoices.filter((i) => i.status === "emise" || i.status === "echec").reduce((sum, i) => sum + i.amount, 0);
  const toBillTotal = invoices.filter((i) => ["en_cours", "emission", "prete", "envoi", "retenue"].includes(i.status)).reduce((sum, i) => sum + i.amount, 0);

  // Préparer / bloquer / débloquer une facture avant son envoi (route admin, la RLS interdit l'écriture directe).
  const [invoiceBusy, setInvoiceBusy] = useState<string | null>(null);
  const runInvoiceAction = async (invoiceId: string, action: InvoiceActionKind) => {
    // Paiement reçu hors Stripe : facture marquée payée ici et sur Stripe (plus de relance).
    const paid = action === "paid" || action === "paid_order";
    if (paid && !window.confirm("Le client a bien payé cette facture ? Elle sera marquée réglée, ici et sur Stripe.")) return;
    setInvoiceBusy(invoiceId);
    try {
      const res = paid
        ? await fetch("/api/admin/mark-paid", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(action === "paid" ? { invoiceId } : { orderId: invoiceId }) })
        : await fetch("/api/admin/invoices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ invoiceId, action }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) alert(data.error || data.detail || "L'action a échoué.");
    } finally {
      setInvoiceBusy(null);
      load();
    }
  };
  const pendingTotal = unpaidTotal + toBillTotal;
  // Courses livrées sans prix : elles n'entrent dans aucune facture.
  const unpricedDelivered = orders.filter((o) => DELIVERED.includes(o.status) && o.price_estimate == null);
  // Un client est pro s'il a une société OU a commandé en tant qu'entreprise (la fiche société peut être vide).
  const isPro = !!profile?.company || orders.some((o) => o.client_type === "entreprise");

  const back = { href: "/admin/clients", label: "Retour aux clients" };

  if (loading) {
    return (
      <div className="rounded-xl border border-line bg-white">
        <LoadingState text="Chargement du profil client…" />
      </div>
    );
  }

  if (notFound || !profile) {
    return <ErrorState text="Client introuvable." back={back} />;
  }

  return (
    <AdminPage
      back={back}
      eyebrow="Fiche client"
      title={
        <>
          <span>{profile.full_name || "Client sans nom"}</span>
          {isPro ? (
            <span className="flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-accent-dark">
              <Briefcase size={11} /> Entreprise
            </span>
          ) : (
            <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700">Particulier</span>
          )}
        </>
      }
      subtitle={[
        profile.company,
        profile.phone || "Téléphone non renseigné",
        profile.email,
        profile.guest ? "Commande sans compte" : null,
        `Client depuis le ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(profile.created_at))}`,
      ]
        .filter(Boolean)
        .join(" · ")}
      actions={
        profile.guest ? undefined : (
          <Link
            href={`/admin/dispatch?client=${profile.id}&name=${encodeURIComponent(profile.company || profile.full_name || "")}`}
            className="flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-accent-dark px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent hover:text-white"
          >
            Voir dans Courses &amp; dispatch
          </Link>
        )
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard tone="gray" icon={Euro} label="CA généré" value={`${revenue.toFixed(2)} € TTC`} sub={`${htOf(revenue).toFixed(2)} € HT · Hors annulations`} />
        <StatCard
          tone="gray"
          icon={FileText}
          label="Facturation en attente"
          value={`${pendingTotal.toFixed(2)} € TTC`}
          sub={
            unpaidTotal > 0 && toBillTotal > 0
              ? `${unpaidTotal.toFixed(2)} € à régler · ${toBillTotal.toFixed(2)} € en cours d'émission`
              : unpaidTotal > 0
                ? "Factures émises à régler"
                : toBillTotal > 0
                  ? "Facture en cours d'émission"
                  : unpricedDelivered.length > 0
                    ? `${unpricedDelivered.length} course${unpricedDelivered.length > 1 ? "s" : ""} livrée${unpricedDelivered.length > 1 ? "s" : ""} sans prix`
                    : "À jour"
          }
          highlight={pendingTotal > 0 || unpricedDelivered.length > 0}
        />
        <StatCard tone="green" icon={CheckCircle2} label="Déjà payé" value={`${paidTotal.toFixed(2)} € TTC`} sub={`${htOf(paidTotal).toFixed(2)} € HT`} />
        <StatCard tone="gray" icon={Building2} label="Navettes récurrentes" value={String(navettes.length)} sub={navettes.filter((n) => n.status === "active").length > 0 ? `${navettes.filter((n) => n.status === "active").length} active(s)` : undefined} />
      </div>

      {hasAccount && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <div>
            <h2 className="text-[13.5px] font-bold text-ink">Prélèvement automatique</h2>
            <p className="mt-0.5 text-[12.5px] font-medium text-muted">
              {!payMethod ? "Vérification…"
                : payMethod.error ? payMethod.error
                : !payMethod.method ? "Aucune carte ni RIB enregistré."
                : [payMethod.method.label, payMethod.method.detail].filter(Boolean).join(" · ")}
            </p>
          </div>
          {payMethod && !payMethod.error && (
            <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${!payMethod.method ? "bg-amber-50 text-amber-800" : payMethod.expired ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"}`}>
              {!payMethod.method ? "Non renseigné" : payMethod.expired ? "Carte expirée" : payMethod.method.type === "card" ? "Carte enregistrée" : "RIB enregistré"}
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] [&>*]:min-w-0">
        <div className="flex flex-col gap-4">
          {/* Facturation */}
          <div className="flex flex-col rounded-xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="border-b border-line p-5">
              <h2 className="text-[15px] font-bold text-ink">Facturation</h2>
              <p className="mt-0.5 text-[12.5px] font-medium text-muted">
                Une facture par course livrée, envoyée par Stripe dès la livraison, payable sous 30 jours (carte ou virement). Le statut indique si le client a payé.
              </p>
            </div>
            {unpricedDelivered.length > 0 && (
              <div className="border-b border-line bg-amber-50 px-5 py-3 text-[12.5px] font-semibold text-amber-800">
                {unpricedDelivered.length} course{unpricedDelivered.length > 1 ? "s" : ""} livrée{unpricedDelivered.length > 1 ? "s" : ""} sans prix enregistré
                ({unpricedDelivered.map((o) => o.tracking_code ?? o.id.slice(0, 8)).join(", ")}) : elle{unpricedDelivered.length > 1 ? "s" : ""} n&apos;apparaî{unpricedDelivered.length > 1 ? "ssent" : "t"} dans aucune facture tant que le prix n&apos;est pas renseigné.
              </div>
            )}
            <div className="flex flex-col divide-y divide-line">
              {invoices.length === 0 && orderBills.length === 0 && (
                <div className="p-6 text-center text-[13px] font-medium text-muted">
                  {profile.guest ? "Client sans compte : chaque course est payée en ligne à la commande." : "Aucune course livrée facturable pour l'instant."}
                </div>
              )}
              {orderBills.map(({ order: o, payment, amount }) => (
                <div key={o.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="font-mono text-[12.5px] font-bold text-ink">Course {o.tracking_code ?? o.id.slice(0, 8)}</div>
                    <div className="text-[12.5px] text-muted">
                      {new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(o.delivered_at || o.created_at))}
                      {stripeInvoices[o.id]?.url && (
                        <> · <a href={stripeInvoices[o.id].url!} target="_blank" rel="noreferrer" className="font-bold text-accent-dark underline">Voir la facture{stripeInvoices[o.id].number ? ` ${stripeInvoices[o.id].number}` : ""}</a></>
                      )}
                      {stripeInvoices[o.id]?.pdf && (
                        <> · <a href={stripeInvoices[o.id].pdf!} className="font-bold text-accent-dark underline">PDF</a></>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
                    <div className="text-right">
                      <div className="text-[15px] font-bold text-ink">{amount.toFixed(2)} € TTC</div>
                      <div className="text-[11px] font-medium text-muted">{htOf(amount).toFixed(2)} € HT</div>
                    </div>
                    {payment.due && o.stripe_invoice_id && (
                      <InvoiceAction invoiceId={o.id} action="paid_order" label="Marquer comme payée" busy={invoiceBusy} onRun={runInvoiceAction} />
                    )}
                    <span className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${PAYMENT_TONE[payment.tone]}`}>
                      {payment.paid ? <CheckCircle2 size={12} /> : <Clock size={12} />} {payment.label}
                    </span>
                  </div>
                </div>
              ))}
              {invoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <div className="font-bold capitalize text-ink">{inv.monthLabel}</div>
                    <div className="text-[12.5px] text-muted">
                      {inv.number} · {inv.courses} course{inv.courses > 1 ? "s" : ""}
                      {inv.url ? (
                        <> · <a href={inv.url} target="_blank" rel="noreferrer" className="font-bold text-accent-dark underline">Voir la facture</a></>
                      ) : (
                        <> · <span className="font-semibold">pas encore préparée sur Stripe</span> · <Link href={`/admin/factures/${inv.id}`} className="font-bold text-accent-dark underline">Détail des courses</Link></>
                      )}
                      {inv.pdf && (
                        <> · <a href={inv.pdf} className="font-bold text-accent-dark underline">PDF</a></>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
                    <div className="text-right">
                      <div className="text-[15px] font-bold text-ink">{inv.amount.toFixed(2)} € TTC</div>
                      <div className="text-[11px] font-medium text-muted">{htOf(inv.amount).toFixed(2)} € HT</div>
                    </div>
                    {/* Avant l'envoi : l'admin prépare la facture sur Stripe, la relit, peut bloquer l'envoi. */}
                    {(inv.status === "en_cours" || (inv.status === "retenue" && !inv.url)) && (
                      <InvoiceAction invoiceId={inv.id} action="prepare" label="Préparer la facture" busy={invoiceBusy} onRun={runInvoiceAction} primary />
                    )}
                    {(inv.status === "en_cours" || inv.status === "prete") && (
                      <InvoiceAction invoiceId={inv.id} action="hold" label="Bloquer l'envoi" busy={invoiceBusy} onRun={runInvoiceAction} />
                    )}
                    {(inv.status === "prete" || inv.status === "retenue") && inv.url && (
                      <InvoiceAction invoiceId={inv.id} action="redo" label="Annuler et refaire" busy={invoiceBusy} onRun={runInvoiceAction} />
                    )}
                    {(inv.status === "emise" || inv.status === "echec") && (
                      <InvoiceAction invoiceId={inv.id} action="paid" label="Marquer comme payée" busy={invoiceBusy} onRun={runInvoiceAction} />
                    )}
                    {inv.status === "retenue" && inv.url && (
                      <InvoiceAction invoiceId={inv.id} action="release" label="Débloquer l'envoi" busy={invoiceBusy} onRun={runInvoiceAction} primary />
                    )}
                    {inv.status === "payee" ? (
                      <span className="flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-green-700">
                        <CheckCircle2 size={12} /> Réglée
                      </span>
                    ) : inv.status === "echec" ? (
                      <span className="flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700">
                        <Clock size={12} /> Paiement échoué
                      </span>
                    ) : inv.status === "retenue" ? (
                      <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                        <Clock size={12} /> Bloquée, pas envoyée
                      </span>
                    ) : inv.status === "prete" ? (
                      <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-700">
                        <Clock size={12} /> Prête · envoi à 9 h
                      </span>
                    ) : inv.status === "envoi" ? (
                      <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                        <RefreshCw size={12} /> Envoi en cours
                      </span>
                    ) : inv.status === "en_cours" || inv.status === "emission" ? (
                      <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                        <RefreshCw size={12} /> En cours
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700">
                        <Clock size={12} /> {inv.dueDate ? `À régler avant le ${shortDate(inv.dueDate)}` : "À régler"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Commandes */}
          <div className="flex flex-col rounded-xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="border-b border-line p-5">
              <h2 className="text-[15px] font-bold text-ink">Historique des commandes</h2>
              <p className="mt-0.5 text-[12.5px] font-medium text-muted">{orders.length} commande{orders.length > 1 ? "s" : ""} au total.</p>
            </div>
            <div className="flex flex-col divide-y divide-line">
              {orders.length === 0 && (
                <div className="p-6 text-center text-[13px] font-medium text-muted">Aucune commande pour l&apos;instant.</div>
              )}
              {orders.map((o) => (
                <div key={o.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12.5px] font-bold text-ink">{o.tracking_code ?? o.id.slice(0, 8)}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${o.status === "annulee" ? "bg-red-50 text-red-600" : o.status === "livree" ? "bg-green-50 text-green-700" : o.driver_id ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"}`}>
                        {ORDER_STATUS_LABEL[o.status] ?? o.status}
                      </span>
                      {(() => {
                        const payment = !o.billing_status && inMonthlyInvoice.has(o.id) ? null : paymentOf(o);
                        return payment && (
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${PAYMENT_TONE[payment.tone]}`}>{payment.label}</span>
                        );
                      })()}
                    </div>
                    <div className="mt-1 text-[12.5px] text-muted">{o.pickup_address} → {o.dropoff_address}</div>
                  </div>
                  <div className="flex items-center gap-3 text-right">
                    <span className="text-[12.5px] font-semibold text-muted">
                      {new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(o.created_at))}
                    </span>
                    {(() => {
                      const pTtc = orderAmountTTC(o);
                      return (
                        <div className="text-right">
                          <div className="text-[14px] font-bold text-ink">{pTtc ? `${pTtc.toFixed(2)} € TTC` : "-"}</div>
                          {pTtc && <div className="text-[11px] font-medium text-muted">{htOf(pTtc).toFixed(2)} € HT</div>}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navettes */}
          <div className="flex flex-col rounded-xl border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="border-b border-line p-5">
              <h2 className="text-[15px] font-bold text-ink">Navettes récurrentes</h2>
              <p className="mt-0.5 text-[12.5px] font-medium text-muted">{navettes.length} navette{navettes.length > 1 ? "s" : ""} configurée{navettes.length > 1 ? "s" : ""}.</p>
            </div>
            <div className="flex flex-col divide-y divide-line">
              {navettes.length === 0 && (
                <div className="p-6 text-center text-[13px] font-medium text-muted">Aucune navette récurrente pour l&apos;instant.</div>
              )}
              {navettes.map((n) => (
                <div key={n.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink">{n.name}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${n.status === "active" ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                        {n.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="mt-1 text-[12.5px] text-muted">{n.pickup_address} → {n.dropoff_address}</div>
                  </div>
                  <div className="flex items-center gap-3 text-right">
                    <span className="text-[12.5px] font-semibold text-muted">{n.days_str || "Jours non définis"}</span>
                    <div className="text-right">
                      <div className="text-[14px] font-bold text-ink">{n.estimated_price != null ? `${n.estimated_price.toFixed(2)} € TTC` : "Sur devis"}</div>
                      {n.estimated_price && <div className="text-[11px] font-medium text-muted">{htOf(n.estimated_price).toFixed(2)} € HT</div>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Colonne latérale */}
        <div className="flex flex-col gap-4">
          <ProfileEditor clientId={clientId} profile={profile} isPro={isPro} onSaved={load} />

          <div className="rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-bold text-ink">Adresses favorites</h3>
              <span className="rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold text-muted">{addresses.length}</span>
            </div>
            <div className="mt-3 flex flex-col gap-3">
              {addresses.length === 0 && <p className="text-[12.5px] font-medium text-muted">Aucune adresse enregistrée.</p>}
              {addresses.map((a) => (
                <div key={a.id} className="flex items-start gap-2 text-[12.5px]">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-label" />
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-ink">
                      {a.label}
                      {a.is_default && <CheckCircle2 size={12} className="text-green-600" />}
                    </div>
                    <div className="text-muted">{a.address}</div>
                    {a.contact_name && <div className="text-muted">{a.contact_name} · {a.contact_phone}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminPage>
  );
}

type InvoiceActionKind = "prepare" | "hold" | "release" | "redo" | "paid" | "paid_order";

function InvoiceAction({
  invoiceId,
  action,
  label,
  busy,
  onRun,
  primary = false,
}: {
  invoiceId: string;
  action: InvoiceActionKind;
  label: string;
  busy: string | null;
  onRun: (invoiceId: string, action: InvoiceActionKind) => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={busy !== null}
      onClick={() => onRun(invoiceId, action)}
      className={`whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] font-bold transition-colors disabled:opacity-50 ${
        primary ? "bg-accent text-white hover:bg-accent-dark" : "border border-line text-muted hover:border-ink/20 hover:text-ink"
      }`}
    >
      {busy === invoiceId ? "…" : label}
    </button>
  );
}

type EditableKey = "full_name" | "phone" | "company" | "siret" | "vat_number" | "billing_street" | "billing_postal_code" | "billing_city" | "email";

const FIELD_INPUTS: { key: EditableKey; label: string; type?: string; placeholder?: string }[] = [
  { key: "full_name", label: "Nom et prénom" },
  { key: "phone", label: "Téléphone", type: "tel", placeholder: "06 00 00 00 00" },
  { key: "email", label: "Email", type: "email" },
  { key: "company", label: "Société" },
  { key: "siret", label: "SIRET" },
  { key: "vat_number", label: "N° TVA" },
  { key: "billing_street", label: "Adresse de facturation" },
  { key: "billing_postal_code", label: "Code postal" },
  { key: "billing_city", label: "Ville" },
];

function valuesOf(profile: Profile): Record<EditableKey, string> {
  return {
    full_name: profile.full_name ?? "",
    phone: profile.phone ?? "",
    email: profile.email ?? "",
    company: profile.company ?? "",
    siret: profile.siret ?? "",
    vat_number: profile.vat_number ?? "",
    billing_street: profile.billing_street ?? "",
    billing_postal_code: profile.billing_postal_code ?? "",
    billing_city: profile.billing_city ?? "",
  };
}

// Fiche client modifiable par l'admin : nom, téléphone, email, société et facturation.
// Client sans compte : seuls le nom et le téléphone sont modifiables (l'email identifie la commande).
function ProfileEditor({ clientId, profile, isPro, onSaved }: { clientId: string; profile: Profile; isPro: boolean; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<Record<EditableKey, string>>(valuesOf(profile));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const guest = profile.guest;
  const inputs = FIELD_INPUTS.filter((f) => !guest || f.key === "full_name" || f.key === "phone");

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/client-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, fields: values }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) {
        setError(data.error || "L'enregistrement a échoué.");
        return;
      }
      setEditing(false);
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const header = (
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-[13px] font-bold text-ink">{isPro ? "Informations société" : "Coordonnées"}</h3>
      {!editing && (
        <button
          type="button"
          onClick={() => { setValues(valuesOf(profile)); setError(null); setEditing(true); }}
          className="rounded-full border border-line px-2.5 py-0.5 text-[11px] font-bold text-muted hover:border-ink/20 hover:text-ink"
        >
          Modifier
        </button>
      )}
    </div>
  );

  if (!editing) {
    return (
      <div className="rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        {header}
        <div className="mt-3 flex flex-col gap-2.5 text-[12.5px]">
          <InfoRow label="Nom" value={profile.full_name} />
          <InfoRow label="Email" value={profile.email} />
          <InfoRow label="Téléphone" value={profile.phone} />
          {!guest && (
            <>
              <InfoRow label="Société" value={profile.company} />
              <InfoRow label="SIRET" value={profile.siret} />
              <InfoRow label="N° TVA" value={profile.vat_number} />
              <InfoRow label="Adresse de facturation" value={profile.billing_street} />
              <InfoRow label="Code postal" value={profile.billing_postal_code} />
              <InfoRow label="Ville" value={profile.billing_city} />
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
      {header}
      <div className="mt-3 flex flex-col gap-3">
        {inputs.map((f) => (
          <label key={f.key} className="flex flex-col gap-1">
            <span className="font-bold uppercase tracking-wide text-[10.5px] text-label">{f.label}</span>
            <input
              type={f.type ?? "text"}
              value={values[f.key]}
              placeholder={f.placeholder}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              className="h-9 w-full rounded-lg border border-line bg-white px-3 text-[13px] text-ink outline-none focus:border-accent"
            />
          </label>
        ))}
      </div>
      {error && <p className="mt-3 text-[11.5px] font-semibold text-red-600">{error}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setEditing(false)}
          disabled={saving}
          className="rounded-full border border-line px-3 py-1 text-[11.5px] font-bold text-muted hover:text-ink disabled:opacity-50"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="rounded-full bg-accent px-3 py-1 text-[11.5px] font-bold text-white hover:bg-accent-dark disabled:opacity-50"
        >
          {saving ? "…" : "Enregistrer"}
        </button>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="font-bold uppercase tracking-wide text-label">{label}</span>
      <span className="text-right text-ink">{value || "-"}</span>
    </div>
  );
}

const TONES = {
  gray: "bg-paper text-muted",
  green: "bg-green-100 text-green-600",
  orange: "bg-orange-100 text-accent",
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
          <div className="mt-1 font-mono text-[22px] leading-none font-bold tracking-[-0.02em] text-ink tabular-nums">{value}</div>
        </div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${TONES[tone]}`}>
          <Icon size={16} strokeWidth={2.25} />
        </div>
      </div>
      {sub && <div className="mt-3 text-[11px] leading-snug font-medium text-muted">{sub}</div>}
    </div>
  );
}
