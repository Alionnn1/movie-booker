import { Genre, Movie, MovieStatus } from '../models/types';
import { supabase } from './supabase';

export class CatalogError extends Error {}

interface MovieRow {
  id: string;
  title: string;
  genres: string[];
  duration_min: number;
  age_rating: string;
  score: number | string;
  release_year: number;
  release_label: string;
  language: string;
  director: string;
  cast_members: string[];
  synopsis: string;
  color: string;
  status: string;
  tmdb_id?: number | null;
}

const MOVIE_COLUMNS =
  'id, title, genres, duration_min, age_rating, score, release_year, release_label, language, director, cast_members, synopsis, color, status, tmdb_id';

export function toMovie(row: MovieRow): Movie {
  return {
    id: row.id,
    title: row.title,
    genres: row.genres as Genre[],
    durationMin: row.duration_min,
    ageRating: row.age_rating,
    score: Number(row.score),
    releaseYear: row.release_year,
    releaseLabel: row.release_label,
    language: row.language,
    director: row.director,
    cast: row.cast_members,
    synopsis: row.synopsis,
    color: row.color,
    status: row.status as MovieStatus,
    tmdbId: row.tmdb_id ?? null,
  };
}

function fail(message: string | undefined): never {
  const text = (message ?? '').toLowerCase();
  if (text.includes('fetch') || text.includes('network')) {
    throw new CatalogError('No internet connection. Check your connection and try again.');
  }
  throw new CatalogError(`Could not load movies. Please try again.\n(${message ?? 'unknown error'})`);
}

export async function fetchMovies(): Promise<Movie[]> {
  try {
    const { data, error } = await supabase.from('movies').select(MOVIE_COLUMNS).order('title');
    if (error) fail(error.message);
    return (data as MovieRow[]).map(toMovie);
  } catch (e) {
    if (e instanceof CatalogError) throw e;
    fail(e instanceof Error ? e.message : String(e));
  }
}

export async function fetchMovieById(id: string): Promise<Movie | null> {
  try {
    const { data, error } = await supabase.from('movies').select(MOVIE_COLUMNS).eq('id', id).maybeSingle();
    if (error) fail(error.message);
    return data ? toMovie(data as MovieRow) : null;
  } catch (e) {
    if (e instanceof CatalogError) throw e;
    fail(e instanceof Error ? e.message : String(e));
  }
}

export async function fetchCinemaCounts(): Promise<Record<string, number>> {
  try {
    const { data, error } = await supabase.from('movie_cinema_counts').select('movie_id, cinemas');
    if (error) fail(error.message);
    const counts: Record<string, number> = {};
    for (const row of data as { movie_id: string; cinemas: number }[]) counts[row.movie_id] = row.cinemas;
    return counts;
  } catch (e) {
    if (e instanceof CatalogError) throw e;
    fail(e instanceof Error ? e.message : String(e));
  }
}
