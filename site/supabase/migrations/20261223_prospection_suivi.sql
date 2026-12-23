-- Suivi de la prospection envoyée par le Raspberry : contacts, envois et réponses reçues.
-- Écriture par /api/prospection/sync (clé de service) ; lecture et modification réservées à l'admin.

create table if not exists public.prospect_contacts (
  email text primary key check (email = lower(email)),
  name text,
  category text,
  phone text,
  website text,
  postcode text,
  city text,
  status text not null default 'a_contacter'
    check (status in ('a_contacter', 'contacte', 'interesse', 'pas_interesse', 'client')),
  notes text,
  sent_at timestamptz,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists prospect_contacts_status_idx on public.prospect_contacts (status);
create index if not exists prospect_contacts_sent_idx on public.prospect_contacts (sent_at desc);

create table if not exists public.prospect_replies (
  message_id text primary key,
  email text not null references public.prospect_contacts (email) on delete cascade,
  from_address text not null,
  received_at timestamptz not null,
  subject text,
  excerpt text,
  stop boolean not null default false,
  handled boolean not null default false
);
create index if not exists prospect_replies_received_idx on public.prospect_replies (received_at desc);

alter table public.prospect_contacts enable row level security;
alter table public.prospect_replies enable row level security;

drop policy if exists "admin gère les contacts de prospection" on public.prospect_contacts;
create policy "admin gère les contacts de prospection" on public.prospect_contacts
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin gère les réponses de prospection" on public.prospect_replies;
create policy "admin gère les réponses de prospection" on public.prospect_replies
  for all using (public.is_admin()) with check (public.is_admin());
