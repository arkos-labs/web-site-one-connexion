-- Signature demandée par le client à la livraison (case cochée à la création de commande).
-- Distinct de delivery_signature_url, qui contient la signature prise par le chauffeur.
-- À exécuter sur Supabase avant la mise en ligne : sans cette colonne, l'insertion de commande échoue.
alter table public.orders add column if not exists signature_requested boolean not null default false;
