import { NextResponse } from 'next/server';
import { sessionUser } from '@/lib/payment-method';

// Coordonnées bancaires pour le virement direct sur la course livrée.
// Lues côté serveur (BANK_*), seulement pour un client connecté.
export async function GET() {
  const user = await sessionUser();
  if (!user) return NextResponse.json({ error: 'Non connecté.' }, { status: 401 });
  const iban = process.env.BANK_IBAN ?? '';
  if (!iban) return NextResponse.json({ iban: null });
  return NextResponse.json({
    holder: process.env.BANK_HOLDER ?? '',
    iban,
    bic: process.env.BANK_BIC ?? '',
  });
}
