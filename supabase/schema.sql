-- Movie Booker database (Supabase / PostgreSQL)
-- Run this first in the Supabase SQL Editor, then run seed.sql.

-- ---------- Catalogue (read only for the app) ----------
create table public.movies (
  id            text primary key,
  title         text not null,
  genres        text[] not null default '{}',
  duration_min  int not null check (duration_min > 0),
  age_rating    text not null,
  score         numeric(3,1) not null default 0,
  release_year  int not null,
  release_label text not null,
  language      text not null,
  director      text not null,
  cast_members  text[] not null default '{}',
  synopsis      text not null,
  color         text not null,
  status        text not null check (status in ('now_showing', 'coming_soon'))
);

create table public.cinemas (
  id        text primary key,
  name      text not null,
  area      text not null,
  address   text not null,
  amenities text[] not null default '{}'
);

create table public.screens (
  id            text primary key,
  cinema_id     text not null references public.cinemas(id) on delete cascade,
  name          text not null,
  format        text not null check (format in ('Standard', 'IMAX', 'VIP', '4DX')),
  rows          int not null check (rows between 1 and 26),
  seats_per_row int not null check (seats_per_row > 0)
);

create table public.showtimes (
  id             text primary key,
  movie_id       text not null references public.movies(id) on delete cascade,
  cinema_id      text not null references public.cinemas(id) on delete cascade,
  screen_id      text not null references public.screens(id) on delete cascade,
  starts_at      timestamptz not null,
  price_standard numeric(8,2) not null,
  price_premium  numeric(8,2) not null,
  price_vip      numeric(8,2) not null
);
create index showtimes_movie_idx  on public.showtimes (movie_id, starts_at);
create index showtimes_cinema_idx on public.showtimes (cinema_id, starts_at);

-- ---------- User data ----------
-- Email and password live in Supabase Auth (auth.users). This table keeps the rest.
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null,
  phone      text not null default '',
  created_at timestamptz not null default now()
);

create table public.bookings (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  showtime_id    text not null references public.showtimes(id),
  seats          text[] not null,
  total          numeric(8,2) not null,
  payment_method text not null check (payment_method in ('card', 'wallet', 'fawry')),
  status         text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at     timestamptz not null default now()
);
create index bookings_user_idx on public.bookings (user_id, created_at desc);

-- One row per seat of an active booking. The unique key stops two people booking the same seat.
create table public.booking_seats (
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  showtime_id text not null references public.showtimes(id),
  seat_id     text not null,
  category    text not null check (category in ('standard', 'premium', 'vip')),
  price       numeric(8,2) not null,
  primary key (booking_id, seat_id),
  unique (showtime_id, seat_id)
);

-- ---------- Create a profile automatically when a user registers ----------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, phone)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'name', ''),
          coalesce(new.raw_user_meta_data->>'phone', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Booking functions (one transaction each) ----------
-- Rows A-D are standard, E-G premium, H and after VIP. Service fee is 5 EGP per seat.
create function public.create_booking(p_showtime_id text, p_seats text[], p_payment_method text)
returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  v_show    public.showtimes;
  v_screen  public.screens;
  v_booking uuid;
  v_seat    text;
  v_row     int;
  v_num     int;
  v_cat     text;
  v_price   numeric;
  v_total   numeric := 0;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to book.';
  end if;
  if p_seats is null or array_length(p_seats, 1) is null then
    raise exception 'Choose at least one seat.';
  end if;
  if array_length(p_seats, 1) > 8 then
    raise exception 'You can book at most 8 seats.';
  end if;

  select * into v_show from public.showtimes where id = p_showtime_id;
  if not found then raise exception 'Showtime not found.'; end if;
  if v_show.starts_at <= now() then raise exception 'This show has already started.'; end if;
  select * into v_screen from public.screens where id = v_show.screen_id;

  insert into public.bookings (showtime_id, seats, total, payment_method)
  values (p_showtime_id, p_seats, 0, p_payment_method)
  returning id into v_booking;

  foreach v_seat in array p_seats loop
    v_row := ascii(upper(left(v_seat, 1))) - 64;
    v_num := nullif(substring(v_seat from 2), '')::int;
    if v_row < 1 or v_row > v_screen.rows or v_num is null or v_num < 1 or v_num > v_screen.seats_per_row then
      raise exception 'Seat % does not exist.', v_seat;
    end if;
    v_cat := case when v_row <= 4 then 'standard' when v_row <= 7 then 'premium' else 'vip' end;
    v_price := case v_cat when 'standard' then v_show.price_standard
                          when 'premium'  then v_show.price_premium
                          else v_show.price_vip end;
    begin
      insert into public.booking_seats (booking_id, showtime_id, seat_id, category, price)
      values (v_booking, p_showtime_id, upper(v_seat), v_cat, v_price);
    exception when unique_violation then
      raise exception 'Seat % was just booked by someone else.', v_seat;
    end;
    v_total := v_total + v_price + 5;
  end loop;

  update public.bookings set total = v_total where id = v_booking;
  return v_booking;
end;
$$;

create function public.cancel_booking(p_booking_id uuid) returns void
language plpgsql security invoker set search_path = public as $$
begin
  update public.bookings
     set status = 'cancelled'
   where id = p_booking_id and user_id = auth.uid() and status = 'confirmed';
  if not found then raise exception 'Booking not found or already cancelled.'; end if;
  delete from public.booking_seats where booking_id = p_booking_id;
end;
$$;

-- ---------- Row Level Security ----------
alter table public.movies        enable row level security;
alter table public.cinemas       enable row level security;
alter table public.screens       enable row level security;
alter table public.showtimes     enable row level security;
alter table public.profiles      enable row level security;
alter table public.bookings      enable row level security;
alter table public.booking_seats enable row level security;

create policy "catalogue is public" on public.movies    for select using (true);
create policy "catalogue is public" on public.cinemas   for select using (true);
create policy "catalogue is public" on public.screens   for select using (true);
create policy "catalogue is public" on public.showtimes for select using (true);

create policy "read own profile"   on public.profiles for select using (id = auth.uid());
create policy "update own profile" on public.profiles for update using (id = auth.uid());

create policy "read own bookings"   on public.bookings for select using (user_id = auth.uid());
create policy "add own bookings"    on public.bookings for insert with check (user_id = auth.uid());
create policy "update own bookings" on public.bookings for update using (user_id = auth.uid());

-- Everyone signed in can see which seats are taken (only seat ids, no names).
create policy "see taken seats" on public.booking_seats for select to authenticated using (true);
create policy "add seats to own booking" on public.booking_seats for insert
  with check (exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid()));
create policy "remove seats of own booking" on public.booking_seats for delete
  using (exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid()));
