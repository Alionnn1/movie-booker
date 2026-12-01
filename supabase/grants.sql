-- Give the app (anon and signed-in users) access to the tables.
-- Row Level Security policies in schema.sql still decide which rows each user can see.
grant usage on schema public to anon, authenticated;

grant select on public.movies, public.cinemas, public.screens, public.showtimes to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.bookings to authenticated;
grant select, insert, delete on public.booking_seats to authenticated;

grant execute on function public.create_booking(text, text[], text) to authenticated;
grant execute on function public.cancel_booking(uuid) to authenticated;
