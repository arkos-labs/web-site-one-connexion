import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { isServedAddress, MAX_FLASH_DELIVERIES, ServiceLevel } from '@/lib/pricing';
import { priceRoute, deliveriesOf } from '@/lib/route-distance';
import { orderScheduledAt } from '@/lib/order-schedule';
import { formulaHoursError } from '@/lib/service-hours';
import { sessionUser, customerIdFor, savedMethodOf } from '@/lib/payment-method';
import { notifyPaidOrder } from '@/lib/telegram-dashboard';
import { sendOrderConfirmation } from '@/lib/order-confirmation';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2025-02-24.acacia',
});

// Paiement en 1 clic avec le moyen enregistré du client connecté, sans passer par la page Stripe.
//  - « carte » (régler maintenant) : débit immédiat de la carte, ou prélèvement SEPA lancé ;
//  - « fin_de_mois » (dans les 30 jours) : débit programmé à J+30 (cron deferred-payments).
// Si la banque demande une confirmation (3-D Secure) ou refuse : { fallback: true }, le client
// passe par la page Stripe habituelle. Le montant est recalculé ici, jamais lu dans la requête.
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

// La commande est validée : alerte Telegram et e-mail de confirmation (la facture part à la livraison).
async function announce(admin: Parameters<typeof sendOrderConfirmation>[0], trackingCode: string) {
  await notifyPaidOrder(trackingCode).catch((e) => console.error('Telegram paid-order notify failed:', e));
  await sendOrderConfirmation(admin, trackingCode);
}

export async function POST(req: Request) {
  const user = await sessionUser();
  if (!user) return NextResponse.json({ fallback: true });

  try {
    const { trackingCode, paymentMode } = await req.json();
    if (typeof trackingCode !== 'string' || !/^OC-[A-Z0-9]{8}$/.test(trackingCode)) {
      return NextResponse.json({ error: 'Commande invalide.' }, { status: 400 });
    }
    const deferred = paymentMode === 'fin_de_mois';

    const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
    const { data: order } = await admin
      .from('orders')
      .select('id, user_id, created_at, status, payment_mode, billing_status, pickup_address, dropoff_address, stops, delai, client_type, siret, return_trip, price_estimate, scheduled_at, notes, source')
      .eq('tracking_code', trackingCode)
      .maybeSingle();
    if (!order || order.user_id !== user.id || order.payment_mode || order.billing_status === 'paye'
        || Date.now() - new Date(order.created_at).getTime() > MAX_AGE_MS
        || ['annulee', 'cancelled'].includes(order.status)) {
      return NextResponse.json({ fallback: true });
    }
    const deliveries = deliveriesOf(order);
    if (!isServedAddress(order.pickup_address) || deliveries.some((a) => !isServedAddress(a))) {
      return NextResponse.json({ error: 'Adresse hors zone.' }, { status: 400 });
    }
    if (order.delai === 'flash' && deliveries.length > MAX_FLASH_DELIVERIES) {
      return NextResponse.json({ error: `En Super 1 h, ${MAX_FLASH_DELIVERIES} adresses de livraison au maximum.` }, { status: 400 });
    }

    const customerId = await customerIdFor(admin, stripe, user, false);
    const saved = await savedMethodOf(stripe, customerId);
    if (!saved || !customerId) return NextResponse.json({ fallback: true });

    // Particulier : carte uniquement, réglée tout de suite (ni prélèvement, ni paiement à 30 jours).
    const pro = order.client_type === 'entreprise' && !!order.siret;
    if (!pro && (deferred || saved.method.type !== 'card')) return NextResponse.json({ fallback: true });

    // Course A → B, plus chaque adresse de livraison en plus (lib/pricing.ts).
    const hoursProblem = formulaHoursError(order.delai || 'standard', orderScheduledAt(order), order.created_at);
    if (hoursProblem) return NextResponse.json({ error: hoursProblem }, { status: 400 });
    const { total: price, degraded } = await priceRoute(order.pickup_address, deliveries, (order.delai || 'standard') as ServiceLevel, !!order.return_trip, orderScheduledAt(order) ?? order.created_at);
    if (degraded) return NextResponse.json({ error: 'Calcul de distance indisponible, réessayez dans un instant.' }, { status: 503 });
    if (order.price_estimate != null && Math.abs(Number(order.price_estimate) - price) > 0.01) {
      return NextResponse.json({ error: 'Le prix a changé depuis la commande : paiement annulé.' }, { status: 409 });
    }
    const common = { amount_due: price, stripe_customer_id: customerId, stripe_payment_method_id: saved.method.id };

    if (deferred) {
      const dueDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
      await admin.from('orders').update({
        ...common, payment_mode: 'fin_de_mois', billing_status: 'a_debiter', payment_due_date: dueDate,
      }).eq('id', order.id);
      if (order.source === 'attente_validation') await announce(admin, trackingCode);
      return NextResponse.json({ ok: true, scheduled: true, method: saved.method.label });
    }

    let pi: Stripe.PaymentIntent;
    try {
      pi = await stripe.paymentIntents.create(
        {
          amount: Math.round(price * 100),
          currency: 'eur',
          customer: customerId,
          payment_method: saved.method.id,
          payment_method_types: [saved.method.type],
          off_session: true,
          confirm: true,
          description: `Course ${trackingCode}`,
          metadata: { orderId: trackingCode, purpose: 'one_click' },
        },
        { idempotencyKey: `pay-saved-${order.id}` }
      );
    } catch (err: any) {
      // Carte refusée ou authentification demandée : la page Stripe prend le relais.
      console.error('Paiement 1 clic refusé :', trackingCode, err?.code ?? err?.message);
      const pending = err?.raw?.payment_intent?.id;
      if (pending) await stripe.paymentIntents.cancel(pending).catch(() => {});
      return NextResponse.json({ fallback: true, reason: err?.code ?? 'refus' });
    }

    if (pi.status !== 'succeeded' && pi.status !== 'processing') {
      await stripe.paymentIntents.cancel(pi.id).catch(() => {});
      return NextResponse.json({ fallback: true, reason: pi.status });
    }

    // Carte : payé tout de suite. Prélèvement SEPA : en cours (confirmé par le webhook sous quelques jours).
    const paid = pi.status === 'succeeded';
    await admin.from('orders').update({
      ...common, payment_mode: 'carte',
      billing_status: paid ? 'paye' : 'prelevement_en_cours',
      ...(paid ? { paid_at: new Date().toISOString() } : {}),
    }).eq('id', order.id);

    if (order.client_type === 'particulier' || order.source === 'attente_validation') {
      await announce(admin, trackingCode);
    }
    return NextResponse.json({ ok: true, paid, method: saved.method.label });
  } catch (err: any) {
    console.error('Paiement 1 clic :', err?.message ?? err);
    return NextResponse.json({ fallback: true });
  }
}
