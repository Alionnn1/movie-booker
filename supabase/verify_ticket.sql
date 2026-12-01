-- Check a scanned ticket. Returns only what the cinema entrance needs to see.
-- Run this once in the Supabase SQL Editor.
create or replace function public.verify_ticket(p_booking_id uuid)
returns table (
  booking_id uuid,
  status text,
  movie_title text,
  cinema_name text,
  screen_name text,
  starts_at timestamptz,
  seats text[]
)
language sql security definer set search_path = public stable as $$
  select b.id, b.status, m.title, c.name, s.name, st.starts_at, b.seats
  from public.bookings b
  join public.showtimes st on st.id = b.showtime_id
  join public.movies m on m.id = st.movie_id
  join public.cinemas c on c.id = st.cinema_id
  join public.screens s on s.id = st.screen_id
  where b.id = p_booking_id
    and auth.uid() is not null;
$$;

revoke all on function public.verify_ticket(uuid) from public;
grant execute on function public.verify_ticket(uuid) to authenticated;
