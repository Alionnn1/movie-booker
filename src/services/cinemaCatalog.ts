import { Amenity, Cinema, CinemaScreen, Movie, ScreenFormat, Showtime } from '../models/types';
import { toMovie } from './movieCatalog';
import { supabase } from './supabase';

export class CinemaError extends Error {}

interface CinemaRow {
  id: string;
  name: string;
  area: string;
  address: string;
  amenities: string[];
}

interface ScreenRow {
  id: string;
  cinema_id: string;
  name: string;
  format: string;
  rows: number;
  seats_per_row: number;
}

interface ShowtimeRow {
  id: string;
  movie_id: string;
  cinema_id: string;
  screen_id: string;
  starts_at: string;
  price_standard: number | string;
  price_premium: number | string;
  price_vip: number | string;
}

export interface ShowtimeItem {
  showtime: Showtime;
  screen: CinemaScreen;
  cinema: Cinema;
  movie: Movie;
}

const MOVIE_COLUMNS =
  'id, title, genres, duration_min, age_rating, score, release_year, release_label, language, director, cast_members, synopsis, color, status, tmdb_id';
const SHOWTIME_SELECT = `id, movie_id, cinema_id, screen_id, starts_at, price_standard, price_premium, price_vip,
  screens (id, cinema_id, name, format, rows, seats_per_row),
  cinemas (id, name, area, address, amenities),
  movies (${MOVIE_COLUMNS})`;

export function toCinema(row: CinemaRow): Cinema {
  return { id: row.id, name: row.name, area: row.area, address: row.address, amenities: row.amenities as Amenity[] };
}

export function toScreen(row: ScreenRow): CinemaScreen {
  return {
    id: row.id,
    cinemaId: row.cinema_id,
    name: row.name,
    format: row.format as ScreenFormat,
    rows: row.rows,
    seatsPerRow: row.seats_per_row,
  };
}

export function toShowtime(row: ShowtimeRow): Showtime {
  return {
    id: row.id,
    movieId: row.movie_id,
    cinemaId: row.cinema_id,
    screenId: row.screen_id,
    startsAt: row.starts_at,
    prices: {
      standard: Number(row.price_standard),
      premium: Number(row.price_premium),
      vip: Number(row.price_vip),
    },
  };
}

function toItem(row: Record<string, unknown>): ShowtimeItem {
  return {
    showtime: toShowtime(row as unknown as ShowtimeRow),
    screen: toScreen(row.screens as ScreenRow),
    cinema: toCinema(row.cinemas as CinemaRow),
    movie: toMovie(row.movies as Parameters<typeof toMovie>[0]),
  };
}

export function dayRange(dayKey: string): { from: string; to: string } {
  const [y, m, d] = dayKey.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const end = new Date(y, m - 1, d + 1);
  const now = new Date();
  return { from: (start < now ? now : start).toISOString(), to: end.toISOString() };
}

function fail(message: string | undefined): never {
  const text = (message ?? '').toLowerCase();
  if (text.includes('fetch') || text.includes('network')) {
    throw new CinemaError('No internet connection. Check your connection and try again.');
  }
  throw new CinemaError(`Could not load cinemas. Please try again.\n(${message ?? 'unknown error'})`);
}

async function run<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (e) {
    if (e instanceof CinemaError) throw e;
    fail(e instanceof Error ? e.message : String(e));
  }
}

export function fetchCinemas(): Promise<{ cinema: Cinema; screens: number }[]> {
  return run(async () => {
    const { data, error } = await supabase
      .from('cinemas')
      .select('id, name, area, address, amenities, screens (id)')
      .order('name');
    if (error) fail(error.message);
    return (data as (CinemaRow & { screens: { id: string }[] })[]).map((row) => ({
      cinema: toCinema(row),
      screens: row.screens?.length ?? 0,
    }));
  });
}

export function fetchCinema(id: string): Promise<{ cinema: Cinema; screens: CinemaScreen[] } | null> {
  return run(async () => {
    const { data, error } = await supabase
      .from('cinemas')
      .select('id, name, area, address, amenities, screens (id, cinema_id, name, format, rows, seats_per_row)')
      .eq('id', id)
      .maybeSingle();
    if (error) fail(error.message);
    if (!data) return null;
    const row = data as CinemaRow & { screens: ScreenRow[] };
    const screens = row.screens.map(toScreen).sort((a, b) => a.name.localeCompare(b.name));
    return { cinema: toCinema(row), screens };
  });
}

export function fetchShowtimesForMovie(movieId: string, dayKey: string): Promise<ShowtimeItem[]> {
  return run(async () => {
    const { from, to } = dayRange(dayKey);
    const { data, error } = await supabase
      .from('showtimes')
      .select(SHOWTIME_SELECT)
      .eq('movie_id', movieId)
      .gte('starts_at', from)
      .lt('starts_at', to)
      .order('starts_at');
    if (error) fail(error.message);
    return (data as Record<string, unknown>[]).map(toItem);
  });
}

export function fetchShowtimesForCinema(cinemaId: string, dayKey: string): Promise<ShowtimeItem[]> {
  return run(async () => {
    const { from, to } = dayRange(dayKey);
    const { data, error } = await supabase
      .from('showtimes')
      .select(SHOWTIME_SELECT)
      .eq('cinema_id', cinemaId)
      .gte('starts_at', from)
      .lt('starts_at', to)
      .order('starts_at');
    if (error) fail(error.message);
    return (data as Record<string, unknown>[]).map(toItem);
  });
}

export function fetchShowtime(id: string): Promise<ShowtimeItem | null> {
  return run(async () => {
    const { data, error } = await supabase.from('showtimes').select(SHOWTIME_SELECT).eq('id', id).maybeSingle();
    if (error) fail(error.message);
    return data ? toItem(data as Record<string, unknown>) : null;
  });
}
