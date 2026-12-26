/**
 * lib/payment-reminder-email.ts
 * E-mail de rappel envoyé la veille de l'échéance de règlement, via l'API Resend.
 * Un seul e-mail par client, qui liste toutes ses courses arrivant à échéance demain.
 */
import { EMAIL_LOGO_ATTACHMENT } from '@/lib/email-logo';
import { EMAIL, PHONE_DISPLAY } from '@/lib/site-content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n: number) => `${n.toFixed(2).replace('.', ',')} € TTC`;

export type ReminderOrder = { trackingCode: string; amount?: number | string | null };

export async function sendPaymentReminderEmail(i: {
  to: string;
  name: string;
  orders: ReminderOrder[];
  dueDate: string;
  /** Règlement par virement : lien vers les informations à recopier dans sa banque. */
  virementUrl?: string;
  /** « demain » par défaut (cron de la veille). */
  when?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('RESEND_API_KEY manquante : rappel de règlement non envoyé.');
    return false;
  }
  const from = process.env.INVOICE_FROM ?? `ONE CONNEXION <${EMAIL}>`;
  const when = i.when ?? 'demain';
  const many = i.orders.length > 1;
  const total = i.orders.reduce((s, o) => s + (Number(o.amount) || 0), 0);
  const subjectRef = many ? `${i.orders.length} courses` : `la course ${i.orders[0].trackingCode}`;

  const lines = i.orders
    .map((o) => `<li style="margin:0 0 4px;">Course ${esc(o.trackingCode)}${o.amount != null && o.amount !== '' ? ` : ${eur(Number(o.amount))}` : ''}</li>`)
    .join('');

  const intro = many
    ? `Petit rappel : votre règlement pour ${i.orders.length} courses est prévu ${when} (${esc(i.dueDate)}), pour un total de ${eur(total)} :`
    : `Petit rappel : votre règlement${i.orders[0].amount != null && i.orders[0].amount !== '' ? ` de ${eur(Number(i.orders[0].amount))}` : ''} pour la course ${esc(i.orders[0].trackingCode)} est prévu ${when} (${esc(i.dueDate)})${i.virementUrl ? ', par virement' : ''}.`;

  const html = `<!doctype html><html lang="fr"><body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#222222;font-size:15px;line-height:1.6;">
<div style="padding:20px 24px;">
<p style="margin:0 0 14px;">Bonjour ${esc(i.name || '')},</p>
<p style="margin:0 0 14px;">${intro}</p>
${many ? `<ul style="margin:0 0 14px;padding-left:20px;">${lines}</ul>` : ''}
${i.virementUrl
    ? `<p style="margin:0 0 18px;">Pour régler, cliquez sur le bouton ci-dessous : vous y retrouverez les coordonnées bancaires et les informations à indiquer sur votre virement.</p>
<p style="margin:0 0 22px;"><a href="${esc(i.virementUrl)}" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:bold;">Voir les informations de virement</a></p>
<p style="margin:0 0 14px;">Si votre virement est déjà parti, ne tenez pas compte de ce message.</p>`
    : `<p style="margin:0 0 14px;">Rien à faire si votre carte ou votre compte est en ordre.</p>`}
<p style="margin:0 0 20px;">Une question ? Répondez directement à cet e-mail ou appelez le ${esc(PHONE_DISPLAY)}.</p>
<p style="margin:0;">Cordialement,</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:20px;width:100%;border-top:1px solid #ececec;"><tr>
<td style="padding:20px 0 0;vertical-align:middle;width:96px;"><img src="cid:logo" width="90" height="26" alt="ONE CONNEXION" style="display:block;border:0;height:auto;"></td>
<td style="padding:20px 0 0 18px;vertical-align:middle;"><div style="border-left:3px solid #ed5518;padding:6px 0 6px 18px;"><p style="margin:0;font-weight:700;color:#0E0F10;font-size:14px;">ONE CONNEXION</p><p style="margin:2px 0 0;font-size:12px;color:#6b6a67;">Coursier et livraison express à Paris</p></div></td>
</tr></table>
</div></body></html>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [i.to],
        reply_to: EMAIL,
        subject: `Rappel : règlement prévu ${when} pour ${subjectRef} - ONE CONNEXION`,
        html,
        attachments: [EMAIL_LOGO_ATTACHMENT],
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error('Resend a refusé le rappel de règlement :', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('Envoi du rappel de règlement échoué :', err);
    return false;
  }
}
