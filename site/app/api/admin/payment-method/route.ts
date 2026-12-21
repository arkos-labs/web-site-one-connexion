import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { requireAdmin, adminSupabase } from '@/lib/admin-auth';
import { savedMethodOf, describeMethod } from '@/lib/payment-method';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Fiche client (admin) : la carte ou le RIB enregistré pour le prélèvement, et son état chez Stripe.
export async function GET(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const clientId = new URL(req.url).searchParams.get('clientId') ?? '';
  if (!UUID.test(clientId)) return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });

  try {
    const admin = adminSupabase();
    const { data: account } = await admin.auth.admin.getUserById(clientId);
    const { data: client } = await admin.from('clients').select('stripe_customer_id').eq('id', clientId).maybeSingle();
    const { data: orders } = await admin.from('orders').select('stripe_customer_id').eq('user_id', clientId)
      .not('stripe_customer_id', 'is', null).order('created_at', { ascending: false });

    const customers = [...new Set([
      account?.user?.app_metadata?.stripe_customer_id as string | undefined,
      client?.stripe_customer_id as string | undefined,
      ...(orders ?? []).map((o) => o.stripe_customer_id as string),
    ].filter((id): id is string => !!id))];

    let found: { method: ReturnType<typeof describeMethod>; pm: Stripe.PaymentMethod } | null = null;
    for (const id of customers) {
      found = await savedMethodOf(stripe, id);
      // Moyen rattaché au client Stripe sans être son moyen par défaut.
      if (!found) {
        const list = await stripe.paymentMethods.list({ customer: id, limit: 5 });
        const pm = list.data.find((p) => describeMethod(p));
        if (pm) found = { method: describeMethod(pm), pm };
      }
      if (found) break;
    }
    if (!found?.method) return NextResponse.json({ method: null });

    // Carte : valable jusqu'à la fin du mois d'expiration. RIB : Stripe ne le confirme qu'au premier prélèvement.
    const card = found.pm.card;
    const expired = !!card && new Date(card.exp_year, card.exp_month, 1) <= new Date();
    return NextResponse.json({ method: found.method, expired });
  } catch (err: any) {
    console.error('Moyen de paiement (admin) :', err?.message);
    return NextResponse.json({ error: 'Vérification impossible.' }, { status: 500 });
  }
}
