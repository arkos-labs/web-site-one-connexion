/**
 * lib/contact-notify.ts
 * Notification email (API Resend) à chaque nouveau message du formulaire /contact.
 * Ne lève jamais d'erreur : le message est déjà enregistré en base.
 */
import { EMAIL_LOGO_ATTACHMENT } from '@/lib/email-logo';
import { EMAIL } from "@/lib/site-content";

type ContactMessage = { name: string; email: string; company: string; message: string };

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export async function notifyNewContact(msg: ContactMessage): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY manquante : notification contact non envoyée.");
    return;
  }

  const from = process.env.CONTACT_FROM ?? `ONE CONNEXION <${EMAIL}>`;
  const to = process.env.CONTACT_NOTIFY_TO ?? EMAIL;
  const who = oneLine(msg.company ? `${msg.name} (${msg.company})` : msg.name);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: msg.email,
        attachments: [EMAIL_LOGO_ATTACHMENT],
        subject: `Nouveau message de contact - ${who}`,
        html: `<!doctype html><html lang="fr"><body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#222222;font-size:15px;line-height:1.7;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;"><tr><td style="padding:24px 28px;">
<img src="cid:logo" width="150" height="43" alt="ONE CONNEXION" style="display:block;border:0;height:auto;margin-bottom:20px;">
<p style="margin:0 0 16px;font-weight:700;">Nouveau message de contact</p>
<p style="margin:0;"><strong>Nom :</strong> ${escapeHtml(msg.name)}</p>
${msg.company ? `<p style="margin:0;"><strong>Entreprise :</strong> ${escapeHtml(msg.company)}</p>` : ""}
<p style="margin:0 0 20px;"><strong>E-mail :</strong> ${escapeHtml(msg.email)}</p>
<p style="margin:0 0 6px;"><strong>Message :</strong></p>
<p style="margin:0 0 24px;white-space:pre-wrap;">${escapeHtml(msg.message)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 26px;"><tr><td style="border-radius:12px;background:#ed5518;box-shadow:0 6px 16px rgba(237,85,24,0.32);">
<a href="mailto:${escapeHtml(msg.email)}?subject=${encodeURIComponent("Re : votre message ONE CONNEXION")}" style="display:inline-block;padding:18px 40px;font-size:17px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px;">Répondre au client &rarr;</a>
</td></tr></table>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px;width:100%;border-top:1px solid #ececec;"><tr>
<td style="padding:20px 0 0;vertical-align:middle;width:96px;"><img src="cid:logo" width="72" height="21" alt="ONE CONNEXION" style="display:block;border:0;height:auto;"></td>
<td style="padding:20px 0 0 18px;vertical-align:middle;border-left:3px solid #ed5518;"><p style="margin:0;font-weight:700;color:#0E0F10;font-size:14px;">ONE CONNEXION</p><p style="margin:2px 0 0;font-size:12px;color:#6b6a67;">Coursier et livraison express à Paris</p></td>
</tr></table>
<p style="margin:14px 0 0;font-size:12px;color:#888888;">Message enregistré dans la base (contact_messages).</p>
</td></tr></table></body></html>`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Resend a refusé l'envoi :", res.status, await res.text());
  } catch (err) {
    console.error("Notification contact échouée :", err);
  }
}
