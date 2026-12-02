import { useCallback, useMemo, useState } from 'react';
import { Cinema, CinemaScreen, Movie, Showtime } from '../models/types';
import { fetchMovieById } from '../services/movieCatalog';
import {
  fetchCinema,
  fetchCinemas,
  fetchShowtimesForCinema,
  fetchShowtimesForMovie,
  ShowtimeItem,
} from '../services/cinemaCatalog';
import { dateKey, dayLabel } from '../utils/format';
import { useLoad } from './useLoad';

export const DAYS_AHEAD = 7;

export interface DayOption {
  key: string;
  top: string;
  bottom: string;
}

function buildDays(): DayOption[] {
  const today = new Date();
  return Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const label = dayLabel(d, today);
    return { key: dateKey(d), top: label.top, bottom: label.bottom };
  });
}

export function filterCinemas<T extends { cinema: Cinema }>(list: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  return list.filter(
    (x) => q === '' || x.cinema.name.toLowerCase().includes(q) || x.cinema.area.toLowerCase().includes(q),
  );
}

export function useCinemasViewModel() {
  const [query, setQuery] = useState('');
  const { data, status, error, retry } = useLoad(fetchCinemas, [] as { cinema: Cinema; screens: number }[]);
  const cinemas = useMemo(() => filterCinemas(data, query), [data, query]);
  return { query, setQuery, cinemas, status, error, retry };
}

export interface CinemaMovieRow {
  movie: Movie;
  items: ShowtimeItem[];
}

export function groupByMovie(items: ShowtimeItem[]): CinemaMovieRow[] {
  const map = new Map<string, CinemaMovieRow>();
  items.forEach((item) => {
    const row = map.get(item.movie.id) ?? { movie: item.movie, items: [] };
    row.items.push(item);
    map.set(item.movie.id, row);
  });
  return Array.from(map.values());
}

export function useCinemaDetailsViewModel(id: string | undefined) {
  const days = useMemo(() => buildDays(), []);
  const [dayKey, setDayKey] = useState(days[0].key);

  const loadCinema = useCallback(() => (id ? fetchCinema(id) : Promise.resolve(null)), [id]);
  const cinemaLoad = useLoad(loadCinema, null as { cinema: Cinema; screens: CinemaScreen[] } | null);

  const loadShows = useCallback(() => (id ? fetchShowtimesForCinema(id, dayKey) : Promise.resolve([])), [id, dayKey]);
  const showsLoad = useLoad(loadShows, [] as ShowtimeItem[]);
  const rows = useMemo(() => groupByMovie(showsLoad.data), [showsLoad.data]);

  return {
    cinema: cinemaLoad.data?.cinema,
    screens: cinemaLoad.data?.screens ?? [],
    status: cinemaLoad.status,
    error: cinemaLoad.error,
    retry: cinemaLoad.retry,
    days,
    dayKey,
    setDayKey,
    rows,
    showsStatus: showsLoad.status,
    showsError: showsLoad.error,
    retryShows: showsLoad.retry,
  };
}

export interface CinemaGroup {
  cinema: Cinema;
  items: { showtime: Showtime; screen: CinemaScreen }[];
}

export function groupByCinema(items: ShowtimeItem[]): CinemaGroup[] {
  const map = new Map<string, CinemaGroup>();
  items.forEach(({ cinema, showtime, screen }) => {
    const group = map.get(cinema.id) ?? { cinema, items: [] };
    group.items.push({ showtime, screen });
    map.set(cinema.id, group);
  });
  return Array.from(map.values());
}

export function useShowtimesViewModel(movieId: string | undefined) {
  const days = useMemo(() => buildDays(), []);
  const [dayKey, setDayKey] = useState(days[0].key);

  const loadMovie = useCallback(() => (movieId ? fetchMovieById(movieId) : Promise.resolve(null)), [movieId]);
  const movieLoad = useLoad(loadMovie, null as Movie | null);

  const loadShows = useCallback(
    () => (movieId ? fetchShowtimesForMovie(movieId, dayKey) : Promise.resolve([])),
    [movieId, dayKey],
  );
  const showsLoad = useLoad(loadShows, [] as ShowtimeItem[]);
  const groups = useMemo(() => groupByCinema(showsLoad.data), [showsLoad.data]);

  return {
    movie: movieLoad.data,
    days,
    dayKey,
    setDayKey,
    groups,
    status: showsLoad.status,
    error: showsLoad.error,
    retry: showsLoad.retry,
  };
}
