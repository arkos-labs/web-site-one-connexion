/**
 * lib/order-confirmation.ts (serveur)
 * E-mail « Votre commande est confirmée » (API Resend) : numéro de course, trajet, prix, infos d'accès
 * saisies par le client (étage, code, contact, consignes) pour le retrait et la livraison, bouton
 * « Suivre ma commande ». Particulier : envoyé après le paiement. Pro : envoyé dès la commande.
 * La facture n'y figure jamais : elle part une seule fois, à la livraison (lib/deliver-order-invoice).
 * Une seule fois par commande : Resend ignore un second envoi avec la même clé d'idempotence (24 h).
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { EMAIL_LOGO_ATTACHMENT } from '@/lib/email-logo';
import { EMAIL, PHONE_DISPLAY, SITE_URL } from '@/lib/site-content';
import { orderRouteLabel } from '@/lib/order-route';
import { normalizeOrderPriceTTC } from '@/lib/price-display';
import { orderFollowUrl } from '@/lib/order-link';

const DELAIS: Record<string, string> = {
  standard: 'Normal (3 h)',
  urgent: 'Urgent (1 h 30)',
  flash: 'Super (1 h)',
  navette: 'Course programmée',
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n: number) => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

export type AccessInfo = { label: string; rows: { label: string; value: string }[] };

export type OrderConfirmationInput = {
  to: string;
  name: string;
  trackingCode: string;
  route: string;
  delai: string;
  priceTTC: number | null;
  pro: boolean;
  followUrl: string;
  access?: AccessInfo[];
};

export function orderConfirmationHtml(i: OrderConfirmationInput): string {
  const payment = i.pro
    ? 'Votre facture vous sera envoyée par e-mail à la livraison de la course.'
    : '<strong style="color:#1a7f37">Paiement reçu.</strong> Votre facture vous sera envoyée par e-mail à la livraison de la course.';

  const row = (label: string, value: string) =>
    `<tr><td style="padding:10px 14px;color:#666666;width:110px;vertical-align:top;border-top:1px solid #e5e5e5;">${label}</td><td style="padding:10px 14px;border-top:1px solid #e5e5e5;line-height:1.5;">${value}</td></tr>`;

  // Retrait et livraison côte à côte, dans un seul mini tableau (libellés à gauche).
  const accessTable = (() => {
    const [pick, drop] = [i.access?.[0], i.access?.[1]];
    const labels = ['Contact', 'Téléphone', 'Étage', 'Code d’accès', 'Consignes'];
    const val = (a: AccessInfo | undefined, label: string) => a?.rows.find((r) => r.label === label)?.value ?? '';
    const rows = labels.filter((l) => val(pick, l) || val(drop, l));
    if (rows.length === 0) return '';
    const cell = (v: string, mono: boolean, border: boolean) =>
      `<td style="padding:10px 14px;border-top:1px solid #e5e5e5;${border ? 'border-left:1px solid #e5e5e5;' : ''}${mono ? "font-family:'Courier New',monospace;font-weight:700;" : ''}vertical-align:top;">${v ? esc(v) : '—'}</td>`;
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e5e5;border-radius:6px;margin:22px 0 20px;font-size:14px;table-layout:fixed;">
<tr style="background:#F9F7F4;">
<th style="padding:10px 14px;text-align:left;width:26%;color:#666666;font-weight:600;"></th>
<th style="padding:10px 14px;text-align:left;width:37%;font-weight:700;color:#0E0F10;">${esc(pick?.label ?? 'Retrait')}</th>
<th style="padding:10px 14px;text-align:left;width:37%;font-weight:700;color:#0E0F10;border-left:1px solid #e5e5e5;">${esc(drop?.label ?? 'Livraison')}</th>
</tr>
${rows
  .map(
    (l) => `<tr><td style="padding:10px 14px;color:#666666;border-top:1px solid #e5e5e5;vertical-align:top;">${esc(l)}</td>${cell(val(pick, l), l === 'Code d’accès', false)}${cell(val(drop, l), l === 'Code d’accès', true)}</tr>`,
  )
  .join('\n')}
</table>`;
  })();

  return `<!doctype html><html lang="fr"><body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#222222;font-size:15px;line-height:1.6;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;"><tr><td style="padding:24px 28px;">
<img src="cid:logo" width="150" height="43" alt="ONE CONNEXION" style="display:block;border:0;height:auto;margin-bottom:24px;">
<p style="margin:0 0 16px;">Bonjour ${esc(i.name || '')},</p>
<p style="margin:0 0 16px;">Votre commande a bien été passée. Merci de nous avoir fait confiance.</p>
<p style="margin:0 0 16px;">Un coordinateur prend en charge votre course et vous contacte si besoin.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e5e5;border-radius:6px;margin:0 0 20px;">
<tr><td style="padding:10px 14px;color:#666666;width:110px;">Numéro</td><td style="padding:10px 14px;font-weight:700;">${esc(i.trackingCode)}</td></tr>
${row('Trajet', esc(i.route))}
${row('Délai', esc(i.delai))}
${i.priceTTC != null ? row('Prix', `<strong>${eur(i.priceTTC)} TTC</strong>`) : ''}
</table>
${accessTable}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 18px;">
<tr><td style="border-radius:10px;background:#ed5518;box-shadow:0 4px 12px rgba(237,85,24,0.28);">
<a href="${esc(i.followUrl)}" style="display:inline-block;padding:16px 34px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;letter-spacing:.02em;">Suivre ma commande &rarr;</a>
</td></tr></table>
<p style="margin:0 0 16px;font-size:13px;color:#666666;">Vous pouvez suivre chaque étape depuis votre espace client. ${payment}</p>
<p style="margin:0 0 24px;">Un souci avec votre course ? Répondez à cet e-mail ou appelez-nous au ${esc(PHONE_DISPLAY)}, nous le réglons tout de suite.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px;width:100%;border-top:1px solid #ececec;">
<tr>
<td style="padding:20px 0 0;vertical-align:middle;width:96px;">
<img src="cid:logo" width="72" height="21" alt="ONE CONNEXION" style="display:block;border:0;height:auto;">
</td>
<td style="padding:20px 0 0 18px;vertical-align:middle;border-left:3px solid #ed5518;">
<p style="margin:0;font-weight:700;color:#0E0F10;font-size:14px;">ONE CONNEXION</p>
<p style="margin:2px 0 0;font-size:12px;color:#6b6a67;">Coursier et livraison express à Paris</p>
<p style="margin:2px 0 0;font-size:12px;"><a href="${SITE_URL}" style="color:#ed5518;text-decoration:none;">www.oneconnexion.com</a></p>
</td>
</tr>
</table>
</td></tr></table></body></html>`;
}

/** Infos d'accès saisies par le client pour un point (retrait ou livraison). Les champs vides sont omis. */
function accessFor(
  title: string,
  o: { contact_name?: string | null; contact_phone?: string | null; access_code?: string | null; floor?: string | null; instructions?: string | null },
): AccessInfo {
  const rows: { label: string; value: string }[] = [];
  if (o.contact_name?.trim()) rows.push({ label: 'Contact', value: o.contact_name.trim() });
  if (o.contact_phone?.trim()) rows.push({ label: 'Téléphone', value: o.contact_phone.trim() });
  if (o.floor?.trim()) rows.push({ label: 'Étage', value: o.floor.trim() });
  if (o.access_code?.trim()) rows.push({ label: 'Code d’accès', value: o.access_code.trim() });
  if (o.instructions?.trim()) rows.push({ label: 'Consignes', value: o.instructions.trim() });
  return { label: title, rows };
}

/**
 * Envoie la confirmation d'une commande. Sans erreur bloquante : une commande ne doit jamais échouer
 * parce que l'e-mail n'est pas parti. Renvoie true si Resend l'a accepté.
 */
export async function sendOrderConfirmation(admin: SupabaseClient, trackingCode: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('RESEND_API_KEY manquante : confirmation de commande non envoyée.');
    return false;
  }
  try {
    const { data: o } = await admin
      .from('orders')
      .select(
        'id, user_id, tracking_code, contact_email, contact_name, raison_sociale, client_type, pickup_address, dropoff_address, stops, delai, price_estimate, amount_due, pickup_contact_name, pickup_contact_phone, pickup_access_code, pickup_floor, pickup_instructions, dropoff_contact_name, dropoff_contact_phone, dropoff_access_code, dropoff_floor, dropoff_instructions, delivery_access_code',
      )
      .eq('tracking_code', trackingCode)
      .maybeSingle();
    if (!o) return false;

    // Commande passée depuis l'espace client : pas d'e-mail de contact, celui du compte.
    let to = (o.contact_email as string | null)?.trim() || null;
    if (!to && o.user_id) {
      const { data } = await admin.auth.admin.getUserById(o.user_id);
      to = data.user?.email ?? null;
    }
    if (!to) return false;

    const pro = o.client_type === 'entreprise';
    const price = o.amount_due != null ? Number(o.amount_due) : normalizeOrderPriceTTC(o.price_estimate, o.pickup_address, o.dropoff_address, o.delai);

    const access: AccessInfo[] = [
      accessFor('Retrait', {
        contact_name: o.pickup_contact_name,
        contact_phone: o.pickup_contact_phone,
        access_code: o.pickup_access_code,
        floor: o.pickup_floor,
        instructions: o.pickup_instructions,
      }),
      accessFor('Livraison', {
        contact_name: o.dropoff_contact_name,
        contact_phone: o.dropoff_contact_phone,
        access_code: o.dropoff_access_code ?? o.delivery_access_code,
        floor: o.dropoff_floor,
        instructions: o.dropoff_instructions,
      }),
    ];

    const html = orderConfirmationHtml({
      to,
      name: (o.contact_name as string) || (o.raison_sociale as string) || '',
      trackingCode: o.tracking_code,
      route: orderRouteLabel(o),
      delai: DELAIS[o.delai as string] ?? (o.delai as string) ?? '',
      priceTTC: price,
      pro,
      followUrl: orderFollowUrl(o.tracking_code, o.id),
      access,
    });

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `order-confirmation-${o.id}`,
      },
      body: JSON.stringify({
        from: process.env.INVOICE_FROM ?? `ONE CONNEXION <${EMAIL}>`,
        to: [to],
        reply_to: EMAIL,
        subject: `Commande ${o.tracking_code} confirmée - ONE CONNEXION`,
        html,
        attachments: [EMAIL_LOGO_ATTACHMENT],
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error('Resend a refusé la confirmation de commande :', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('Confirmation de commande non envoyée :', trackingCode, err instanceof Error ? err.message : err);
    return false;
  }
}
