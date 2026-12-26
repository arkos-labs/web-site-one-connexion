/**
 * lib/virement-link.ts
 * Lien personnel vers les informations de virement d'une course, envoyé dans l'e-mail de rappel.
 * Signé (HMAC) : le client l'ouvre sans se connecter, et il n'est pas devinable.
 */
import { createHmac, timingSafeEqual } from 'crypto';
import { SITE_URL } from '@/lib/site-content';

function sign(orderId: string): string | null {
  const secret = process.env.CRON_SECRET;
  if (!secret) return null;
  return createHmac('sha256', secret).update(`virement:${orderId}`).digest('hex');
}

export function virementUrl(orderId: string): string {
  const key = sign(orderId);
  if (!key) throw new Error('CRON_SECRET manquant : lien de virement impossible');
  return `${SITE_URL}/virement/${orderId}?k=${key}`;
}

export function isValidVirementKey(orderId: string, key: unknown): boolean {
  const expected = sign(orderId);
  if (!expected || typeof key !== 'string') return false;
  const a = Buffer.from(key);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
