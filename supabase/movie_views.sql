-- Number of cinemas that still have upcoming shows for each movie.
-- Run this once in the Supabase SQL Editor.
create or replace view public.movie_cinema_counts
with (security_invoker = true) as
select movie_id, count(distinct cinema_id)::int as cinemas
from public.showtimes
where starts_at > now()
group by movie_id;

grant select on public.movie_cinema_counts to anon, authenticated;
