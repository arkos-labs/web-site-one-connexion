/**
 * lib/invoice-email.ts
 * E-mail « Votre facture » envoyé au client à la livraison de sa course (API Resend).
 * Trois cas : déjà payée (facture acquittée), à régler avant une date, ou prélevée automatiquement.
 * Mise en page sobre, comme les autres e-mails clients.
 */
import { EMAIL_LOGO_ATTACHMENT } from '@/lib/email-logo';
import { EMAIL, PHONE_DISPLAY, SITE_URL } from '@/lib/site-content';

export type InvoiceEmailInput = {
  to: string;
  name: string;
  number: string;
  trackingCode: string;
  totalCents: number;
  /** paid = déjà payée · due = à régler avant dueDate · auto = prélèvement automatique à dueDate */
  state: 'paid' | 'due' | 'auto';
  dueDate?: Date | null;
  pdfUrl?: string | null;
  hostedUrl?: string | null;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (c: number) => (c / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const day = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });

export async function sendInvoiceEmail(i: InvoiceEmailInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('RESEND_API_KEY manquante : e-mail de facture non envoyé.');
    return false;
  }
  const from = process.env.INVOICE_FROM ?? `ONE CONNEXION <${EMAIL}>`;

  const statusLine =
    i.state === 'paid'
      ? `<span style="color:#1a7f37;font-weight:700;">Facture acquittée</span>`
      : i.state === 'auto'
        ? `Prélevée automatiquement le ${i.dueDate ? day(i.dueDate) : 'jour de l’échéance'}`
        : `<span style="color:#c94410;font-weight:700;">À régler</span> avant le ${i.dueDate ? day(i.dueDate) : 'jour de l’échéance'}`;

  const note =
    i.state === 'paid'
      ? 'Votre paiement a bien été reçu, il ne vous reste rien à régler.'
      : i.state === 'auto'
        ? 'Aucune action n’est nécessaire : le prélèvement se fait sur le moyen de paiement que vous avez enregistré.'
        : 'Vous pouvez régler par carte depuis le lien ci-dessous, ou par virement.';

  const primary = i.state === 'due' ? i.hostedUrl : i.pdfUrl ?? i.hostedUrl;
  const primaryLabel = i.state === 'due' ? 'Régler la facture' : 'Télécharger la facture (PDF)';

  const html = `<!doctype html><html lang="fr"><body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#222222;font-size:15px;line-height:1.6;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;"><tr><td style="padding:24px 28px;">
<img src="cid:logo" width="150" height="43" alt="ONE CONNEXION" style="display:block;border:0;height:auto;margin-bottom:24px;">
<p style="margin:0 0 16px;">Bonjour ${esc(i.name || '')},</p>
<p style="margin:0 0 20px;">Votre course <strong>${esc(i.trackingCode)}</strong> a bien été livrée. Merci de nous avoir fait confiance.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e5e5;border-radius:6px;margin:0 0 20px;font-size:14px;table-layout:fixed;">
<tr><td style="padding:10px 14px;color:#666666;width:34%;">Facture n°</td><td style="padding:10px 14px;font-weight:700;">${esc(i.number)}</td></tr>
<tr><td style="padding:10px 14px;color:#666666;border-top:1px solid #e5e5e5;">Montant TTC</td><td style="padding:10px 14px;border-top:1px solid #e5e5e5;font-weight:700;">${eur(i.totalCents)}</td></tr>
<tr><td style="padding:10px 14px;color:#666666;border-top:1px solid #e5e5e5;">Statut</td><td style="padding:10px 14px;border-top:1px solid #e5e5e5;">${statusLine}</td></tr>
</table>
<p style="margin:0 0 20px;font-size:13px;color:#666666;">${note}</p>
${primary ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 18px;"><tr><td style="border-radius:10px;background:#ed5518;box-shadow:0 4px 12px rgba(237,85,24,0.28);"><a href="${esc(primary)}" style="display:inline-block;padding:16px 34px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;letter-spacing:.02em;">${primaryLabel} &rarr;</a></td></tr></table>` : ''}
<p style="margin:0 0 24px;">Une question sur cette facture ? Répondez à cet e-mail ou appelez-nous au ${esc(PHONE_DISPLAY)}.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px;width:100%;border-top:1px solid #ececec;"><tr>
<td style="padding:20px 0 0;vertical-align:middle;width:96px;"><img src="cid:logo" width="72" height="21" alt="ONE CONNEXION" style="display:block;border:0;height:auto;"></td>
<td style="padding:20px 0 0 18px;vertical-align:middle;border-left:3px solid #ed5518;"><p style="margin:0;font-weight:700;color:#0E0F10;font-size:14px;">ONE CONNEXION</p><p style="margin:2px 0 0;font-size:12px;color:#6b6a67;">Coursier et livraison express à Paris</p><p style="margin:2px 0 0;font-size:12px;"><a href="${SITE_URL}" style="color:#ed5518;text-decoration:none;">www.oneconnexion.com</a></p></td>
</tr></table>
</td></tr></table></body></html>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [i.to],
        reply_to: EMAIL,
        subject: `Votre facture ONE CONNEXION n° ${i.number}${i.state === 'paid' ? ' (acquittée)' : ''}`,
        html,
        attachments: [EMAIL_LOGO_ATTACHMENT],
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error('Resend a refusé la facture :', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('Envoi de la facture échoué :', err);
    return false;
  }
}
