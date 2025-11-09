-- Create driver trip logs table for TLC compliance tracking
create table if not exists public.driver_trip_logs (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  trip_date date not null,
  trip_time time without time zone not null,
  pickup_address text not null,
  dropoff_address text not null,
  fare_amount numeric(10, 2) not null check (fare_amount >= 0),
  payment_type text not null check (
    payment_type in ('cash', 'zelle', 'venmo', 'cash_app', 'other')
  ),
  tlc_license_plate text,
  trip_type text not null check (
    trip_type in ('street_hail', 'pull_up_lead', 'returning_client', 'other')
  ),
  notes text,
  status text not null default 'logged' check (
    status in ('logged', 'draft', 'archived')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helpful indexes for querying
create index if not exists idx_driver_trip_logs_driver_id on public.driver_trip_logs(driver_id);
create index if not exists idx_driver_trip_logs_trip_date on public.driver_trip_logs(trip_date desc, trip_time desc);

-- Ensure updated_at stays current
create trigger update_driver_trip_logs_updated_at
  before update on public.driver_trip_logs
  for each row execute function update_updated_at_column();

-- Enable row-level security
alter table public.driver_trip_logs enable row level security;

-- Policies to enforce driver ownership
create policy "Drivers can view their trip logs" on public.driver_trip_logs
  for select using (driver_id = auth.uid());

create policy "Drivers can insert their trip logs" on public.driver_trip_logs
  for insert with check (driver_id = auth.uid());

create policy "Drivers can update their trip logs" on public.driver_trip_logs
  for update using (driver_id = auth.uid())
  with check (driver_id = auth.uid());

create policy "Drivers can delete their trip logs" on public.driver_trip_logs
  for delete using (driver_id = auth.uid());

