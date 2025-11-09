-- Helper functions to determine user role membership using security definer
create or replace function public.is_driver(user_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists(
    select 1
    from public.drivers d
    where d.id = user_id
      and coalesce(d.active, true)
  );
$$;

create or replace function public.is_rider(user_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists(
    select 1
    from public.riders r
    where r.user_id = user_id
      and coalesce(r.active, true)
  );
$$;

grant execute on function public.is_driver(uuid) to authenticated;
grant execute on function public.is_rider(uuid) to authenticated;

-- Refresh RLS policies for favorites to leverage the helper functions
drop policy if exists "Riders can save driver favorites" on public.favorites;
drop policy if exists "Drivers can save rider favorites" on public.favorites;
drop policy if exists "Riders can delete driver favorites" on public.favorites;
drop policy if exists "Drivers can delete rider favorites" on public.favorites;

create policy "Riders can save driver favorites" on public.favorites
  for insert with check (
    auth.uid() = user_id
    and favorite_type = 'driver'
    and public.is_rider(auth.uid())
  );

create policy "Drivers can save rider favorites" on public.favorites
  for insert with check (
    auth.uid() = user_id
    and favorite_type = 'rider_post'
    and public.is_driver(auth.uid())
  );

create policy "Riders can delete driver favorites" on public.favorites
  for delete using (
    auth.uid() = user_id
    and favorite_type = 'driver'
    and public.is_rider(auth.uid())
  );

create policy "Drivers can delete rider favorites" on public.favorites
  for delete using (
    auth.uid() = user_id
    and favorite_type = 'rider_post'
    and public.is_driver(auth.uid())
  );

