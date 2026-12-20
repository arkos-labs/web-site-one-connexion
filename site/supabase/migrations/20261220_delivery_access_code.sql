-- Digicode / code d'accès à la livraison, lu par l'app chauffeur (colonne attendue par MissionDetails).
-- Déjà appliquée sur la base de production.
alter table public.orders add column if not exists delivery_access_code text;
