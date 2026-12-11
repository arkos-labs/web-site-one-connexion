import { NextResponse } from 'next/server';
import { isServedAddress, MAX_FLASH_DELIVERIES, ServiceLevel } from '@/lib/pricing';
import { priceRoute } from '@/lib/route-distance';
/**
 * Prix d'une course pour le formulaire de commande.
 * C'est le même calcul (priceRoute) que celui utilisé au paiement (create-checkout) : le prix affiché
 * avant paiement est donc exactement celui qui sera débité.
 */
const LEVELS: ServiceLevel[] = ['navette', 'standard', 'urgent', 'flash'];

// Cette route appelle des services externes (adresses, itinéraires) : limite par IP (par instance
// serverless), appels acceptés seulement depuis le site, tailles plafonnées.
// Un formulaire demande jusqu'à 4 prix à chaque changement d'adresse : la limite en tient compte.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 600;
const MAX_ADDRESS_LENGTH = 300;
const MAX_DELIVERIES = 12;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_HITS;
}

/** Refuse les appels venant d'un autre site (le navigateur envoie toujours Origin sur un POST). */
function fromOtherSite(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host !== req.headers.get('host');
  } catch {
    return true;
  }
}

export async function POST(req: Request) {
  try {
    if (fromOtherSite(req)) return NextResponse.json({ error: 'Appel refusé.' }, { status: 403 });
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
    if (rateLimited(ip)) return NextResponse.json({ error: 'Trop de demandes, réessayez dans quelques minutes.' }, { status: 429 });

    const body = await req.json();
    const pickup = String(body?.pickupAddress ?? '').trim();
    const deliveries = (Array.isArray(body?.deliveries) ? body.deliveries : [])
      .map((d: unknown) => String(d ?? '').trim())
      .filter(Boolean);
    const service = String(body?.service ?? 'standard') as ServiceLevel;
    const returnTrip = !!body?.returnTrip;

    if (!pickup || deliveries.length === 0 || !LEVELS.includes(service)) {
      return NextResponse.json({ error: 'Paramètres manquants.' }, { status: 400 });
    }
    if (deliveries.length > MAX_DELIVERIES || [pickup, ...deliveries].some((a: string) => a.length > MAX_ADDRESS_LENGTH)) {
      return NextResponse.json({ error: 'Adresses trop nombreuses ou trop longues.' }, { status: 400 });
    }
    if (!isServedAddress(pickup) || deliveries.some((a: string) => !isServedAddress(a))) {
      return NextResponse.json({ error: 'Adresse non reconnue : nous livrons uniquement à Paris et en Île-de-France.' }, { status: 400 });
    }
    if (service === 'flash' && deliveries.length > MAX_FLASH_DELIVERIES) {
      return NextResponse.json({ error: `En Super 1 h, ${MAX_FLASH_DELIVERIES} adresses de livraison au maximum.` }, { status: 400 });
    }

    // Heure d'enlèvement programmée (ISO), sinon maintenant : sert au supplément de soirée (dès 20h).
    const whenRaw = typeof body?.when === 'string' ? body.when : null;
    const when = whenRaw && !Number.isNaN(new Date(whenRaw).getTime()) ? whenRaw : null;
    const { total, base, extras, degraded } = await priceRoute(pickup, deliveries, service, returnTrip, when);
    // Distance non mesurée (service de cartes indisponible) : pas de prix proposé, plutôt qu'un prix faux.
    if (degraded) {
      return NextResponse.json({ error: 'Calcul de distance indisponible, réessayez dans un instant.' }, { status: 503 });
    }
    return NextResponse.json({ total, base, extras });
  } catch (error) {
    console.error('Calcul de prix impossible :', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Prix indisponible, réessayez.' }, { status: 500 });
  }
}
