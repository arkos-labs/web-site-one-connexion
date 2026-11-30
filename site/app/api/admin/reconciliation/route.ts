import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { compareAmounts, type ReconRow } from '@/lib/reconciliation';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

const MAX_ROWS = 300;
const PARALLEL = 8;

// Rapprochement site / Stripe des commandes payées : montant enregistré (orders.amount_due)
// contre ce que Stripe a réellement encaissé sur la facture. Réservé aux administrateurs, lecture seule.
export async function GET(req: Request) {
  const cookieStore = await cookies();
  const auth = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll() },
  });
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Non connecté.' }, { status: 401 });
  const { data: profile } = await auth.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Réservé aux administrateurs.' }, { status: 403 });

  const days = Math.min(365, Math.max(1, Number(new URL(req.url).searchParams.get('jours')) || 90));
  const since = new Date(Date.now() - days * 86400000).toISOString();

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data: orders, error } = await supabase
    .from('orders')
    .select('id, tracking_code, created_at, contact_name, raison_sociale, amount_due, stripe_invoice_id')
    .eq('billing_status', 'paye')
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(MAX_ROWS);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const list = orders ?? [];
  const invoices = new Map<string, { amount_paid: number; status: string | null } | null>();
  const ids = [...new Set(list.map((o) => o.stripe_invoice_id).filter((v): v is string => !!v))];
  for (let i = 0; i < ids.length; i += PARALLEL) {
    await Promise.all(
      ids.slice(i, i + PARALLEL).map(async (id) => {
        try {
          const inv = await stripe.invoices.retrieve(id);
          invoices.set(id, { amount_paid: inv.amount_paid, status: inv.status ?? null });
        } catch {
          invoices.set(id, null); // Stripe injoignable ou facture introuvable : signalé, jamais ignoré
        }
      })
    );
  }

  const rows: ReconRow[] = list.map((o) => {
    const siteAmount = o.amount_due == null ? null : Number(o.amount_due);
    return {
      id: o.id,
      trackingCode: o.tracking_code,
      createdAt: o.created_at,
      clientName: o.raison_sociale || o.contact_name || null,
      siteAmount,
      ...compareAmounts(siteAmount, o.stripe_invoice_id ? invoices.get(o.stripe_invoice_id) : null, !!o.stripe_invoice_id),
    };
  });

  const sum = (f: (r: ReconRow) => number | null) => Math.round(rows.reduce((t, r) => t + (f(r) ?? 0), 0) * 100) / 100;
  return NextResponse.json({
    days,
    truncated: list.length === MAX_ROWS,
    totals: {
      count: rows.length,
      site: sum((r) => r.siteAmount),
      stripe: sum((r) => (r.state === 'ok' || r.state === 'ecart' ? r.stripeAmount : null)),
      anomalies: rows.filter((r) => r.state !== 'ok').length,
    },
    rows,
  });
}
