-- Attribue automatiquement chaque nouvelle commande au chauffeur Nicolas Cherki.
-- Pour désactiver : alter table public.orders disable trigger orders_auto_assign;
create or replace function public.orders_auto_assign() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.driver_id is null and new.status in ('en_attente','pending','confirmee') then
    update public.orders
       set driver_id = '4f3e5068-e7c1-4e6c-8d3e-25cdbf96fd4a', status = 'assigned', assigned_at = now()
     where id = new.id;
  end if;
  return null;
end $$;

revoke execute on function public.orders_auto_assign() from public, anon, authenticated;

drop trigger if exists orders_auto_assign on public.orders;
create trigger orders_auto_assign after insert on public.orders
  for each row execute function public.orders_auto_assign();
