/**
 * Rapprochement site / Stripe : pour chaque commande payée, le montant enregistré sur le site
 * (orders.amount_due) est comparé à ce que Stripe a réellement encaissé (facture, en centimes).
 */

export type ReconRow = {
  id: string;
  trackingCode: string;
  createdAt: string;
  clientName: string | null;
  siteAmount: number | null; // € enregistré sur le site
  stripeAmount: number | null; // € encaissé selon Stripe
  stripeStatus: string | null; // statut de la facture Stripe
  state: "ok" | "ecart" | "stripe_non_paye" | "hors_stripe" | "sans_facture" | "stripe_indisponible";
  gap: number | null; // site − Stripe, en €
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Compare un montant du site et une facture Stripe (montants Stripe en centimes). */
export function compareAmounts(
  siteAmount: number | null,
  invoice: { amount_paid: number; status: string | null } | null | undefined,
  hasInvoiceId: boolean
): Pick<ReconRow, "stripeAmount" | "stripeStatus" | "state" | "gap"> {
  if (!hasInvoiceId) return { stripeAmount: null, stripeStatus: null, state: "sans_facture", gap: null };
  if (!invoice) return { stripeAmount: null, stripeStatus: null, state: "stripe_indisponible", gap: null };
  const stripeAmount = round2(invoice.amount_paid / 100);
  const stripeStatus = invoice.status ?? null;
  if (stripeStatus !== "paid") return { stripeAmount, stripeStatus, state: "stripe_non_paye", gap: null };
  // Facture marquée payée à la main (espèces, virement direct) : Stripe n'a rien encaissé.
  if (invoice.amount_paid === 0) return { stripeAmount, stripeStatus, state: "hors_stripe", gap: null };
  if (siteAmount == null) return { stripeAmount, stripeStatus, state: "ecart", gap: null };
  const gap = round2(siteAmount - stripeAmount);
  return { stripeAmount, stripeStatus, state: Math.abs(gap) < 0.005 ? "ok" : "ecart", gap };
}

export const STATE_LABELS: Record<ReconRow["state"], string> = {
  ok: "Conforme",
  ecart: "Écart",
  stripe_non_paye: "Non payé sur Stripe",
  hors_stripe: "Payé hors Stripe",
  sans_facture: "Sans facture Stripe",
  stripe_indisponible: "Stripe injoignable",
};
