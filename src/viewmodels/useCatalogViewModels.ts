import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking } from 'react-native';
import { Genre, GENRES, Movie } from '../models/types';
import { fetchCinemaCounts, fetchMovieById, fetchMovies } from '../services/movieCatalog';
import { filterMovies, splitByStatus } from '../utils/movieFilters';

type Status = 'loading' | 'ready' | 'error';

function useLoad<T>(load: () => Promise<T>, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    load()
      .then((result) => {
        if (!active) return;
        setData(result);
        setStatus('ready');
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Something went wrong.');
        setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { data, status, error, retry };
}

export function useHomeViewModel() {
  const { data: movies, status, error, retry } = useLoad(fetchMovies, [] as Movie[]);
  const parts = useMemo(() => splitByStatus(movies), [movies]);
  return { ...parts, genres: GENRES, status, error, retry };
}

const loadSearchData = () => Promise.all([fetchMovies(), fetchCinemaCounts()]);

export function useSearchViewModel(initialGenre: Genre | null = null) {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState<Genre | null>(initialGenre);
  const { data, status, error, retry } = useLoad(loadSearchData, [[], {}] as [Movie[], Record<string, number>]);
  const [movies, counts] = data;

  const results = useMemo(() => filterMovies(movies, query, genre), [movies, query, genre]);
  const cinemaCount = useCallback((movieId: string) => counts[movieId] ?? 0, [counts]);
  const clear = useCallback(() => {
    setQuery('');
    setGenre(null);
  }, []);

  return {
    query,
    setQuery,
    genre,
    setGenre,
    results,
    cinemaCount,
    clear,
    genres: GENRES,
    status,
    error,
    retry,
  };
}

export function useMovieDetailsViewModel(id: string | undefined) {
  const load = useCallback(async () => {
    if (!id) return { movie: null, cinemas: 0 };
    const [movie, counts] = await Promise.all([fetchMovieById(id), fetchCinemaCounts()]);
    return { movie, cinemas: counts[id] ?? 0 };
  }, [id]);
  const { data, status, error, retry } = useLoad(load, {
    movie: null as Movie | null,
    cinemas: 0,
  });
  const movie = data.movie;
  const isBookable = movie?.status === 'now_showing';

  const openTrailer = useCallback(() => {
    if (!movie) return;
    const q = encodeURIComponent(`${movie.title} official trailer`);
    Linking.openURL(`https://www.youtube.com/results?search_query=${q}`);
  }, [movie]);

  return {
    movie,
    isBookable,
    cinemaCount: data.cinemas,
    openTrailer,
    status,
    error,
    retry,
  };
}
