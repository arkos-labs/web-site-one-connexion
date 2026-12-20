-- Infos d'accès facultatives par étape (enlèvement / livraison), lues par le chauffeur.
-- À exécuter sur Supabase avant la mise en ligne : sans ces colonnes, l'insertion de commande échoue.
alter table public.orders
  add column if not exists pickup_contact_name text,
  add column if not exists pickup_contact_phone text,
  add column if not exists pickup_access_code text,
  add column if not exists pickup_floor text,
  add column if not exists pickup_instructions text,
  add column if not exists dropoff_contact_name text,
  add column if not exists dropoff_contact_phone text,
  add column if not exists dropoff_access_code text,
  add column if not exists dropoff_floor text,
  add column if not exists dropoff_instructions text;
