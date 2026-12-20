import { sendReviewEmail } from '@/lib/review-email';

// Route de TEST UNIQUEMENT : envoie le mail « Votre avis compte » (avec les logos) à une seule adresse,
// passée en paramètre. Protégée par CRON_SECRET, comme les tâches planifiées.
// Usage : GET /api/test-review-email?to=adresse@exemple.com avec l'en-tête Authorization: Bearer <CRON_SECRET>
// À supprimer après le test.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const to = new URL(req.url).searchParams.get('to')?.trim().toLowerCase() ?? '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return Response.json({ error: 'Paramètre « to » invalide' }, { status: 400 });
  }

  const ok = await sendReviewEmail({ to, name: 'Test', trackingCode: 'OC-TEST-AVIS', orderedAt: new Date().toISOString() });
  return Response.json({ sent: ok, to });
}
