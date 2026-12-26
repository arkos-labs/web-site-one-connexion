import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import VirementPanel from "@/components/dashboard/VirementPanel";
import { isValidVirementKey } from "@/lib/virement-link";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/site-content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Règlement par virement",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// Ouverte depuis l'e-mail de rappel par un lien signé : le client voit ses informations de virement sans se connecter.
export default async function VirementPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ k?: string | string[] }>;
}) {
  const { id } = await params;
  const { k } = await searchParams;
  if (!isValidVirementKey(id, k)) notFound();

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data: order } = await supabase
    .from("orders")
    .select("id, tracking_code, amount_due, billing_status, payment_due_date")
    .eq("id", id)
    .maybeSingle();
  if (!order) notFound();

  const iban = process.env.BANK_IBAN ?? "";
  const toPay = ["virement_attendu", "en_retard"].includes(order.billing_status) && Number(order.amount_due) > 0;

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-20 pt-32">
      <p className="text-[13px] text-muted">Course {order.tracking_code}</p>
      <h1 className="mb-6 mt-1 text-2xl font-extrabold text-ink">Règlement par virement</h1>
      {!toPay ? (
        <p className="text-ink">Aucun virement n&apos;est attendu pour cette course.</p>
      ) : iban ? (
        <VirementPanel
          reference={order.tracking_code}
          amountTTC={Number(order.amount_due)}
          dueDate={order.payment_due_date}
          bankDetails={{ holder: process.env.BANK_HOLDER ?? "", iban, bic: process.env.BANK_BIC ?? "" }}
        />
      ) : (
        <p className="text-ink">Les coordonnées bancaires sont indisponibles pour le moment.</p>
      )}
      <p className="mt-8 text-[13px] text-muted">
        Une question ? Appelez le <a href={`tel:${PHONE_TEL}`} className="font-semibold text-ink">{PHONE_DISPLAY}</a>.
      </p>
    </main>
  );
}
