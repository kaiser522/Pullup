-- Add wheelchair and luggage availability flags to drivers table
alter table drivers
  add column if not exists wheelchair_available boolean not null default false,
  add column if not exists luggage_available boolean not null default false;

