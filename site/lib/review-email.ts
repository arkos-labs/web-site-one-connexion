/**
 * lib/review-email.ts
 * E-mail « Comment s'est passée votre course ? » envoyé après la livraison (API Resend),
 * avec un lien qui ouvre directement la fenêtre d'avis de la fiche Google.
 */
import { EMAIL_LOGO_ATTACHMENT } from '@/lib/email-logo';
import { GOOGLE_G_ATTACHMENT } from '@/lib/email-google-logo';
import { EMAIL, PHONE_DISPLAY, SITE_URL } from '@/lib/site-content';

/** Lien direct « Laisser un avis » de la fiche Google Business (Place ID de la fiche). */
export const GOOGLE_REVIEW_URL =
  process.env.GOOGLE_REVIEW_URL ?? 'https://search.google.com/local/writereview?placeid=ChIJ03P4ffzN6gURKEyb9g0skuk';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function sendReviewEmail(i: { to: string; name: string; trackingCode: string; orderedAt?: string | null }): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('RESEND_API_KEY manquante : e-mail d’avis non envoyé.');
    return false;
  }
  const from = process.env.INVOICE_FROM ?? `ONE CONNEXION <${EMAIL}>`;
  // Date à laquelle le client a passé sa course (« du 30 septembre »), pour qu'il la reconnaisse.
  const day = i.orderedAt
    ? ` du ${new Date(i.orderedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' })}`
    : '';

  const html = `<!doctype html><html lang="fr"><body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#222222;font-size:15px;line-height:1.6;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;"><tr><td style="padding:24px 28px;">
<img src="cid:logo" width="150" height="43" alt="ONE CONNEXION" style="display:block;border:0;height:auto;margin-bottom:24px;">
<p style="margin:0 0 16px;">Bonjour ${esc(i.name || '')},</p>
<p style="margin:0 0 16px;">Votre course <strong>${esc(i.trackingCode)}</strong>${esc(day)} a bien été livrée. Merci de nous avoir fait confiance.</p>
<p style="margin:0 0 16px;">Si vous avez 30 secondes, un avis sur Google nous aide beaucoup : c’est ce qui permet à d’autres professionnels de nous trouver.</p>
<p style="margin:0 0 10px;font-size:22px;letter-spacing:4px;color:#f5b301;">★★★★★</p>
<p style="margin:0 0 16px;"><a href="${esc(GOOGLE_REVIEW_URL)}" style="display:inline-block;border:1px solid #dadce0;border-radius:6px;padding:10px 16px;text-decoration:none;color:#3c4043;font-weight:700;"><img src="cid:google-logo" width="18" height="18" alt="Google" style="display:inline-block;vertical-align:middle;border:0;margin-right:8px;"><span style="vertical-align:middle;">Laisser un avis sur Google</span></a></p>
<p style="margin:0 0 24px;font-size:13px;color:#666666;">Il suffit de choisir une note, d’écrire une phrase si vous le souhaitez, puis de valider. Un compte Google est nécessaire.</p>
<p style="margin:0 0 24px;">Un souci avec votre course ? Répondez à cet e-mail ou appelez-nous au ${esc(PHONE_DISPLAY)}, nous le réglons tout de suite.</p>
<p style="margin:0;">Bien cordialement,<br>L’équipe One Connexion<br><a href="${SITE_URL}" style="color:#222222;">www.oneconnexion.com</a></p>
</td></tr></table></body></html>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [i.to],
        reply_to: EMAIL,
        subject: `Comment s’est passée votre livraison${day} ? - ONE CONNEXION`,
        html,
        attachments: [EMAIL_LOGO_ATTACHMENT, GOOGLE_G_ATTACHMENT],
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error('Resend a refusé l’e-mail d’avis :', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('Envoi de l’e-mail d’avis échoué :', err);
    return false;
  }
}
