/**
 * lib/payment-reminder-email.ts
 * E-mail de rappel envoyé la veille de l'échéance de règlement, via l'API Resend.
 * Un seul e-mail par client, qui liste toutes ses courses arrivant à échéance demain.
 */
import { EMAIL, PHONE_DISPLAY } from '@/lib/site-content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n: number) => `${n.toFixed(2).replace('.', ',')} € TTC`;

export type ReminderOrder = { trackingCode: string; amount?: number | string | null };

export async function sendPaymentReminderEmail(i: {
  to: string;
  name: string;
  orders: ReminderOrder[];
  dueDate: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('RESEND_API_KEY manquante : rappel de règlement non envoyé.');
    return false;
  }
  const from = process.env.INVOICE_FROM ?? `ONE CONNEXION <${EMAIL}>`;
  const many = i.orders.length > 1;
  const total = i.orders.reduce((s, o) => s + (Number(o.amount) || 0), 0);
  const subjectRef = many ? `${i.orders.length} courses` : `la course ${i.orders[0].trackingCode}`;

  const lines = i.orders
    .map((o) => `<li style="margin:0 0 4px;">Course ${esc(o.trackingCode)}${o.amount != null && o.amount !== '' ? ` : ${eur(Number(o.amount))}` : ''}</li>`)
    .join('');

  const intro = many
    ? `Petit rappel : votre règlement pour ${i.orders.length} courses est prévu demain (${esc(i.dueDate)}), pour un total de ${eur(total)} :`
    : `Petit rappel : votre règlement${i.orders[0].amount != null && i.orders[0].amount !== '' ? ` de ${eur(Number(i.orders[0].amount))}` : ''} pour la course ${esc(i.orders[0].trackingCode)} est prévu demain (${esc(i.dueDate)}).`;

  const html = `<!doctype html><html lang="fr"><body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#222222;font-size:15px;line-height:1.6;">
<div style="padding:20px 24px;">
<p style="margin:0 0 14px;">Bonjour ${esc(i.name || '')},</p>
<p style="margin:0 0 14px;">${intro}</p>
${many ? `<ul style="margin:0 0 14px;padding-left:20px;">${lines}</ul>` : ''}
<p style="margin:0 0 14px;">Rien à faire si votre carte ou votre compte est en ordre.</p>
<p style="margin:0 0 20px;">Une question ? Répondez directement à cet e-mail ou appelez le ${esc(PHONE_DISPLAY)}.</p>
<p style="margin:0;">Cordialement,<br>ONE CONNEXION</p>
</div></body></html>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [i.to],
        reply_to: EMAIL,
        subject: `Rappel : règlement prévu demain pour ${subjectRef} - ONE CONNEXION`,
        html,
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
