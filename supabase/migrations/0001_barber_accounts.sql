-- =============================================================================
-- 0001: Barber accounts, per-barber bookings and per-barber time slots
--
-- Run this whole file once in the Supabase SQL Editor (or `supabase db push`).
--
-- Model
--   * Barbers sign in with Supabase Auth (email + password). The owner creates
--     each login in the Supabase dashboard, then adds a row to public.barbers.
--   * Every booking belongs to one barber. Each barber has their own queue
--     numbers (tokens) per day.
--   * Barbers open and close time slots for their own day. Closed slots are
--     stored in public.barber_slot_closures. A slot with no closure row is open.
--   * Customers book without an account (unchanged).
--
-- Creating a barber login (repeat for each barber)
--   1. Supabase Dashboard -> Authentication -> Users -> "Add user" ->
--      "Create new user". Enter the email and password, and tick
--      "Auto Confirm User".
--   2. Copy that user's UUID and run:
--        insert into public.barbers (id, display_name)
--        values ('<user-uuid>', 'Ahmed');
--   To stop a barber signing in or being booked:
--        update public.barbers set is_active = false where id = '<user-uuid>';
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

create table public.barbers (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.barbers is
  'One row per barber login. id matches the Supabase Auth user. is_active = false blocks sign-in and new bookings.';

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  barber_id uuid not null references public.barbers (id) on delete restrict,
  booking_date date not null,
  start_time time not null,
  -- Queue number for this barber on this date. Assigned by prepare_booking() so it cannot repeat.
  token integer not null check (token > 0),
  service_id text not null,
  service_name text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  customer_name text not null check (char_length(customer_name) between 2 and 60),
  customer_phone text not null check (char_length(customer_phone) between 7 and 20),
  status text not null default 'waiting'
    check (status in ('waiting', 'serving', 'completed', 'no_show', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_barber_date_token_key unique (barber_id, booking_date, token)
);

comment on table public.bookings is
  'Customer appointments. Each row belongs to one barber and one queue (barber + date). Inserts go through prepare_booking().';

create index bookings_barber_date_slot_idx on public.bookings (barber_id, booking_date, start_time);
create index bookings_date_idx on public.bookings (booking_date);

create table public.barber_slot_closures (
  id uuid primary key default gen_random_uuid(),
  barber_id uuid not null references public.barbers (id) on delete cascade,
  closure_date date not null,
  start_time time not null,
  created_at timestamptz not null default now(),
  constraint barber_slot_closures_barber_date_slot_key unique (barber_id, closure_date, start_time)
);

comment on table public.barber_slot_closures is
  'Time slots a barber has closed for one date. A slot with no row here is open (within shop hours).';

-- -----------------------------------------------------------------------------
-- Timestamps
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger barbers_set_updated_at
  before update on public.barbers
  for each row execute function public.set_updated_at();

create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Booking guard
--
-- Runs before every booking insert. It is the only place that assigns the
-- queue number and enforces slot rules, so two customers booking at the same
-- moment cannot get the same token or overfill a slot.
--
-- Keep v_capacity in sync with SLOT_CAPACITY in src/config/shop.ts.
-- Errors are raised with these messages, which the app maps to friendly text:
--   barber_unavailable, slot_closed, slot_full
-- -----------------------------------------------------------------------------

create or replace function public.prepare_booking()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_capacity constant integer := 3;
  v_active_count integer;
begin
  -- Serialize inserts for one barber and day. The lock is released when the transaction ends.
  perform pg_advisory_xact_lock(
    hashtextextended(new.barber_id::text || ':' || new.booking_date::text, 0)
  );

  if not exists (
    select 1 from public.barbers b where b.id = new.barber_id and b.is_active
  ) then
    raise exception using message = 'barber_unavailable', errcode = 'P0001';
  end if;

  if exists (
    select 1
    from public.barber_slot_closures c
    where c.barber_id = new.barber_id
      and c.closure_date = new.booking_date
      and c.start_time = new.start_time
  ) then
    raise exception using message = 'slot_closed', errcode = 'P0001';
  end if;

  select count(*)
    into v_active_count
    from public.bookings b
    where b.barber_id = new.barber_id
      and b.booking_date = new.booking_date
      and b.start_time = new.start_time
      and b.status <> 'cancelled';

  if v_active_count >= v_capacity then
    raise exception using message = 'slot_full', errcode = 'P0001';
  end if;

  select coalesce(max(b.token), 0) + 1
    into new.token
    from public.bookings b
    where b.barber_id = new.barber_id
      and b.booking_date = new.booking_date;

  return new;
end;
$$;

create trigger bookings_prepare
  before insert on public.bookings
  for each row execute function public.prepare_booking();

-- -----------------------------------------------------------------------------
-- Row Level Security
--
-- The Next.js server uses the service role key, which bypasses RLS, and
-- applies its own checks. These policies protect the tables if anything else
-- (for example the browser with the anon key) ever touches them. Customers
-- have no direct table access.
-- -----------------------------------------------------------------------------

-- Returns the signed-in barber's id, but only while the barber is active.
create or replace function public.active_barber_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select b.id
  from public.barbers b
  where b.id = auth.uid()
    and b.is_active;
$$;

revoke all on function public.active_barber_id() from public;
grant execute on function public.active_barber_id() to authenticated;

alter table public.barbers enable row level security;
alter table public.bookings enable row level security;
alter table public.barber_slot_closures enable row level security;

revoke all on public.barbers from anon, authenticated;
revoke all on public.bookings from anon, authenticated;
revoke all on public.barber_slot_closures from anon, authenticated;

-- Explicit grants. Row Level Security below decides which rows each barber can reach.
grant select on public.barbers to authenticated;
grant select on public.bookings to authenticated;
grant select, insert, delete on public.barber_slot_closures to authenticated;

-- Barbers
create policy "Barbers can read their own profile"
  on public.barbers for select
  to authenticated
  using (id = (select auth.uid()));

-- Bookings: barbers see and update only their own. Only the status column is writable.
create policy "Barbers can read their own bookings"
  on public.bookings for select
  to authenticated
  using (barber_id = (select public.active_barber_id()));

create policy "Barbers can update their own booking status"
  on public.bookings for update
  to authenticated
  using (barber_id = (select public.active_barber_id()))
  with check (barber_id = (select public.active_barber_id()));

grant update (status) on public.bookings to authenticated;

-- Slot closures: barbers manage only their own schedule.
create policy "Barbers can read their own slot closures"
  on public.barber_slot_closures for select
  to authenticated
  using (barber_id = (select public.active_barber_id()));

create policy "Barbers can close their own slots"
  on public.barber_slot_closures for insert
  to authenticated
  with check (barber_id = (select public.active_barber_id()));

create policy "Barbers can reopen their own slots"
  on public.barber_slot_closures for delete
  to authenticated
  using (barber_id = (select public.active_barber_id()));
