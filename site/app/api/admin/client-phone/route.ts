import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PHONE = /^[+0-9 .()-]*$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = 'full_name' | 'phone' | 'company' | 'siret' | 'vat_number' | 'billing_street' | 'billing_postal_code' | 'billing_city' | 'email';
const FIELDS: Field[] = ['full_name', 'phone', 'company', 'siret', 'vat_number', 'billing_street', 'billing_postal_code', 'billing_city', 'email'];
const GUEST_FIELDS: Field[] = ['full_name', 'phone'];

// Modification de la fiche client par l'admin (la RLS interdit l'écriture directe).
//  - { clientId: uuid, fields }            : compte client (profiles + clients) ;
//  - { clientId: "guest:<email>", fields } : client sans compte (contact des commandes, l'email sert de clé).
export async function POST(req: Request) {
  const cookieStore = await cookies();
  const auth = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll() },
  });
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Non connecté.' }, { status: 401 });
  const { data: profile } = await auth.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Réservé aux administrateurs.' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const clientId = body?.clientId;
  const raw = body?.fields;
  if (typeof clientId !== 'string' || !raw || typeof raw !== 'object') {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }
  const isGuest = clientId.startsWith('guest:');
  if (!isGuest && !UUID.test(clientId)) return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });

  // Valeurs nettoyées : vide = null, seules les clés autorisées passent.
  const allowed = isGuest ? GUEST_FIELDS : FIELDS;
  const values: Partial<Record<Field, string | null>> = {};
  for (const key of allowed) {
    if (!(key in raw)) continue;
    const v = raw[key];
    if (v !== null && typeof v !== 'string') return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
    const s = typeof v === 'string' ? v.trim() : null;
    if (s && s.length > 200) return NextResponse.json({ error: 'Valeur trop longue.' }, { status: 400 });
    if (key === 'phone' && s && (!PHONE.test(s) || s.length > 30)) return NextResponse.json({ error: 'Téléphone invalide.' }, { status: 400 });
    if (key === 'email' && s && !EMAIL.test(s)) return NextResponse.json({ error: 'Email invalide.' }, { status: 400 });
    if (key === 'siret' && s && !/^[0-9 ]{9,17}$/.test(s)) return NextResponse.json({ error: 'SIRET invalide.' }, { status: 400 });
    values[key] = s || null;
  }
  if (Object.keys(values).length === 0) return NextResponse.json({ ok: true });

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

  if (isGuest) {
    const email = clientId.slice('guest:'.length);
    if (!email) return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
    const update: Record<string, string | null> = {};
    if ('full_name' in values) update.contact_name = values.full_name ?? null;
    if ('phone' in values) update.contact_phone = values.phone ?? null;
    const { error } = await supabase
      .from('orders')
      .update(update)
      .is('user_id', null)
      .ilike('contact_email', email.replace(/[\\%_]/g, '\\$&'));
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  // Compte client : nom et téléphone sur profiles, le reste sur la fiche société (clients).
  const { data: exists } = await supabase.from('profiles').select('id').eq('id', clientId).eq('role', 'client').maybeSingle();
  if (!exists) return NextResponse.json({ error: 'Client introuvable.' }, { status: 404 });

  const profileUpdate: Record<string, string | null> = {};
  if ('full_name' in values) profileUpdate.full_name = values.full_name ?? null;
  if ('phone' in values) profileUpdate.phone = values.phone ?? null;
  if (Object.keys(profileUpdate).length) {
    const { error } = await supabase.from('profiles').update(profileUpdate).eq('id', clientId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const clientUpdate: Record<string, string | null> = {};
  if ('company' in values) clientUpdate.company_name = values.company ?? null;
  if ('siret' in values) clientUpdate.siret = values.siret ?? null;
  if ('vat_number' in values) clientUpdate.tax_id = values.vat_number ?? null;
  if ('billing_street' in values) clientUpdate.billing_address = values.billing_street ?? null;
  if ('billing_postal_code' in values) clientUpdate.billing_postal_code = values.billing_postal_code ?? null;
  if ('billing_city' in values) clientUpdate.billing_city = values.billing_city ?? null;
  if ('email' in values) clientUpdate.contact_email = values.email ?? null;
  if (Object.keys(clientUpdate).length) {
    const { error } = await supabase.from('clients').upsert({ id: clientId, ...clientUpdate }, { onConflict: 'id' });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
