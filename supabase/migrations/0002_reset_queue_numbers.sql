-- -----------------------------------------------------------------------------
-- Queue numbers restart when the queue is empty
--
-- Before: a new booking got "highest token for the barber and day + 1", counting
-- completed, cancelled and no-show bookings too. After one customer was done,
-- the next customer still got #2.
--
-- After: a new booking gets "highest token among people still waiting or being
-- served + 1", or #1 when nobody is waiting. Numbers still count up while the
-- queue has people in it.
--
-- Uniqueness now applies only to open bookings (waiting or serving), because
-- finished bookings can share a number with a new queue.
--
-- Rollback: drop index bookings_open_token_key; add constraint
-- bookings_barber_date_token_key unique (barber_id, booking_date, token);
-- and restore the previous prepare_booking() from 0001.
-- -----------------------------------------------------------------------------

alter table public.bookings
  drop constraint bookings_barber_date_token_key;

create unique index bookings_open_token_key
  on public.bookings (barber_id, booking_date, token)
  where status in ('waiting', 'serving');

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

  -- Only people still waiting or being served count. An empty queue starts again at 1.
  select coalesce(max(b.token), 0) + 1
    into new.token
    from public.bookings b
    where b.barber_id = new.barber_id
      and b.booking_date = new.booking_date
      and b.status in ('waiting', 'serving');

  return new;
end;
$$;
