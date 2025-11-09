-- Add airport run support fields for drivers
alter table drivers
  add column if not exists offers_airport_runs boolean not null default false;

alter table drivers
  add column if not exists airport_list text[] default '{}'::text[];

-- Optional index to accelerate airport searches
create index if not exists drivers_airport_list_gin_idx
  on drivers using gin (airport_list);
