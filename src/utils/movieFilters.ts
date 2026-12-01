import { Genre, Movie } from '../models/types';

export function filterMovies(movies: Movie[], query: string, genre: Genre | null): Movie[] {
  const q = query.trim().toLowerCase();
  return movies.filter((m) => {
    const matchesText =
      q.length === 0 ||
      m.title.toLowerCase().includes(q) ||
      m.director.toLowerCase().includes(q) ||
      m.cast.some((c) => c.toLowerCase().includes(q));
    const matchesGenre = genre === null || m.genres.includes(genre);
    return matchesText && matchesGenre;
  });
}

export function splitByStatus(movies: Movie[]) {
  const nowShowing = movies.filter((m) => m.status === 'now_showing');
  const comingSoon = movies.filter((m) => m.status === 'coming_soon');
  const featured = [...nowShowing].sort((a, b) => b.score - a.score)[0];
  return { nowShowing, comingSoon, featured };
}
