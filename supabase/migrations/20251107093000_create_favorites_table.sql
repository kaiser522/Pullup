-- Create favorites table to support riders saving drivers and drivers saving rider posts
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  favorite_type text not null check (favorite_type in ('driver', 'rider_post')),
  driver_id uuid references public.drivers(id) on delete cascade,
  rider_post_id uuid references public.rider_posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, driver_id),
  unique (user_id, rider_post_id),
  check (
    (favorite_type = 'driver' and driver_id is not null and rider_post_id is null)
    or
    (favorite_type = 'rider_post' and rider_post_id is not null and driver_id is null)
  )
);

-- Helpful indexes for querying by user and target
create index if not exists idx_favorites_user_type on public.favorites (user_id, favorite_type, created_at desc);
create index if not exists idx_favorites_driver on public.favorites (driver_id);
create index if not exists idx_favorites_rider_post on public.favorites (rider_post_id);

-- Enable row level security
alter table public.favorites enable row level security;

-- RLS policies
create policy "Users can view their favorites" on public.favorites
  for select using (auth.uid() = user_id);

drop policy if exists "Users can insert their favorites" on public.favorites;
drop policy if exists "Users can delete their favorites" on public.favorites;

create policy "Riders can save driver favorites" on public.favorites
  for insert with check (
    auth.uid() = user_id
    and favorite_type = 'driver'
    and exists (
      select 1
      from public.riders r
      where r.user_id = auth.uid()
      and coalesce(r.active, true)
    )
  );

create policy "Drivers can save rider favorites" on public.favorites
  for insert with check (
    auth.uid() = user_id
    and favorite_type = 'rider_post'
    and exists (
      select 1
      from public.drivers d
      where d.id = auth.uid()
      and coalesce(d.active, true)
    )
  );

create policy "Riders can delete driver favorites" on public.favorites
  for delete using (
    auth.uid() = user_id
    and favorite_type = 'driver'
    and exists (
      select 1
      from public.riders r
      where r.user_id = auth.uid()
      and coalesce(r.active, true)
    )
  );

create policy "Drivers can delete rider favorites" on public.favorites
  for delete using (
    auth.uid() = user_id
    and favorite_type = 'rider_post'
    and exists (
      select 1
      from public.drivers d
      where d.id = auth.uid()
      and coalesce(d.active, true)
    )
  );


