import { NextResponse } from 'next/server';
import { isServedAddress, MAX_FLASH_DELIVERIES, ServiceLevel } from '@/lib/pricing';
import { priceRoute } from '@/lib/route-distance';

/**
 * Prix d'une course pour le formulaire de commande.
 * C'est le même calcul (priceRoute) que celui utilisé au paiement (create-checkout) : le prix affiché
 * avant paiement est donc exactement celui qui sera débité.
 */
const LEVELS: ServiceLevel[] = ['navette', 'standard', 'urgent', 'flash'];

export async function POST(req: Request) {
  try {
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
    if (!isServedAddress(pickup) || deliveries.some((a: string) => !isServedAddress(a))) {
      return NextResponse.json({ error: 'Adresse non reconnue : nous livrons uniquement à Paris et en Île-de-France.' }, { status: 400 });
    }
    if (service === 'flash' && deliveries.length > MAX_FLASH_DELIVERIES) {
      return NextResponse.json({ error: `En Super 1 h, ${MAX_FLASH_DELIVERIES} adresses de livraison au maximum.` }, { status: 400 });
    }

    const { total, base, extras, degraded } = await priceRoute(pickup, deliveries, service, returnTrip);
    // Distance non mesurée (service de cartes indisponible) : pas de prix proposé, plutôt qu'un prix faux.
    if (degraded) {
      return NextResponse.json({ error: 'Calcul de distance indisponible, réessayez dans un instant.' }, { status: 503 });
    }
    return NextResponse.json({ total, base, extras });
  } catch (error: any) {
    console.error('Calcul de prix impossible :', error?.message);
    return NextResponse.json({ error: 'Prix indisponible, réessayez.' }, { status: 500 });
  }
}
