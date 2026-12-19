import { NextResponse } from 'next/server';
import { EMAIL, PHONE_DISPLAY } from '@/lib/site-content';

// Plus d'annulation ni de remboursement automatiques : le client doit nous contacter,
// car une course n'est pas remboursée si le livreur est déjà parti.
// L'annulation se fait dans l'admin, le remboursement éventuel à la main dans Stripe.
// Route gardée pour les pages restées ouvertes avec l'ancien bouton.
export async function POST() {
  return NextResponse.json(
    { error: `Pour annuler votre commande, contactez-nous au ${PHONE_DISPLAY} ou à ${EMAIL}. Si le livreur est déjà parti, elle ne pourra pas être remboursée.` },
    { status: 409 }
  );
}
