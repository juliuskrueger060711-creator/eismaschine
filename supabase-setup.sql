create table if not exists public.ice_cream_schedule (
  date date primary key,
  flavors jsonb not null default '[]'::jsonb,
  is_open boolean not null default true,
  change_to_flavor text,
  change_time text,
  updated_at timestamp with time zone not null default timezone('utc', now())
);

alter table public.ice_cream_schedule
add column if not exists is_open boolean not null default true;

alter table public.ice_cream_schedule
add column if not exists change_to_flavor text;

alter table public.ice_cream_schedule
add column if not exists change_time text;

alter table public.ice_cream_schedule enable row level security;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists ice_cream_schedule_updated_at on public.ice_cream_schedule;

create trigger ice_cream_schedule_updated_at
before update on public.ice_cream_schedule
for each row
execute function public.set_updated_at();

drop policy if exists "public can read ice cream schedule" on public.ice_cream_schedule;
create policy "public can read ice cream schedule"
on public.ice_cream_schedule
for select
to anon, authenticated
using (true);

drop policy if exists "admin can insert ice cream schedule" on public.ice_cream_schedule;
create policy "admin can insert ice cream schedule"
on public.ice_cream_schedule
for insert
to authenticated
with check ((auth.jwt() ->> 'email') = 'voxelbeamdesigns@gmail.com');

drop policy if exists "admin can update ice cream schedule" on public.ice_cream_schedule;
create policy "admin can update ice cream schedule"
on public.ice_cream_schedule
for update
to authenticated
using ((auth.jwt() ->> 'email') = 'voxelbeamdesigns@gmail.com')
with check ((auth.jwt() ->> 'email') = 'voxelbeamdesigns@gmail.com');

drop policy if exists "admin can delete ice cream schedule" on public.ice_cream_schedule;
create policy "admin can delete ice cream schedule"
on public.ice_cream_schedule
for delete
to authenticated
using ((auth.jwt() ->> 'email') = 'voxelbeamdesigns@gmail.com');
