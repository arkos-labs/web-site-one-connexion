import type { SupabaseClient } from '@supabase/supabase-js';
import { notifyFailedPayment } from '@/lib/telegram-dashboard';

/**
 * Paiement refusé pour un problème de prix (distance non mesurée, prix différent de celui affiché) :
 * la commande passe en « paiement non réussi » (sans jamais écraser une commande payée) et l'équipe
 * est prévenue sur Telegram, pour rappeler le client au lieu de perdre la commande.
 */
export async function flagPriceRefusal(admin: SupabaseClient, trackingCode: string, reason: string) {
  try {
    const { data: flagged } = await admin
      .from('orders')
      .update({ billing_status: 'echec' })
      .eq('tracking_code', trackingCode)
      .is('billing_status', null) // première fois seulement : une commande payée ou déjà signalée ne bouge pas
      .select('id');
    if (flagged?.length) await notifyFailedPayment(trackingCode, reason);
  } catch (err) {
    console.error('Refus de prix non signalé :', err);
  }
}
