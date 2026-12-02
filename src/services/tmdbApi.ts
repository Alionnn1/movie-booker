export interface MovieImages {
  poster: string | null;
  backdrop: string | null;
}

const IMAGE_BASE = 'https://image.tmdb.org/t/p/';
const cache = new Map<number, Promise<MovieImages>>();

export function imageUrl(path: string | null | undefined, size: 'w342' | 'w500' | 'w780' = 'w500'): string | null {
  return path ? `${IMAGE_BASE}${size}${path}` : null;
}

async function loadImages(tmdbId: number): Promise<MovieImages> {
  const key = process.env.EXPO_PUBLIC_TMDB_API_KEY;
  if (!key) return { poster: null, backdrop: null };
  const response = await fetch(`https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${encodeURIComponent(key)}`);
  if (!response.ok) throw new Error(`TMDB ${response.status}`);
  const body = (await response.json()) as { poster_path?: string | null; backdrop_path?: string | null };
  return { poster: imageUrl(body.poster_path, 'w500'), backdrop: imageUrl(body.backdrop_path, 'w780') };
}

export function getMovieImages(tmdbId: number): Promise<MovieImages> {
  let entry = cache.get(tmdbId);
  if (!entry) {
    entry = loadImages(tmdbId).catch(() => {
      cache.delete(tmdbId);
      return { poster: null, backdrop: null };
    });
    cache.set(tmdbId, entry);
  }
  return entry;
}
