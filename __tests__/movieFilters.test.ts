import { Movie } from '../src/models/types';
import { filterMovies, splitByStatus } from '../src/utils/movieFilters';

function movie(overrides: Partial<Movie>): Movie {
  return {
    id: 'm0',
    title: 'Untitled',
    genres: ['Drama'],
    durationMin: 100,
    ageRating: 'PG',
    score: 0,
    releaseYear: 2026,
    releaseLabel: 'In cinemas',
    language: 'English',
    director: 'Someone',
    cast: [],
    synopsis: '',
    color: '#000000',
    status: 'now_showing',
    ...overrides,
  };
}

const MOVIES: Movie[] = [
  movie({
    id: 'm1',
    title: 'Dune: Part Three',
    genres: ['Sci-Fi', 'Drama'],
    director: 'Denis Villeneuve',
    cast: ['Zendaya'],
    status: 'coming_soon',
  }),
  movie({ id: 'm2', title: 'Hexed', genres: ['Animation', 'Comedy'], cast: ['Hailee Steinfeld'] }),
  movie({ id: 'm3', title: 'Violent Night 2', genres: ['Action', 'Comedy'], cast: ['David Harbour'], score: 7.5 }),
];

describe('filterMovies (search and category filter)', () => {
  it('returns every movie when the search is empty and no category is chosen', () => {
    expect(filterMovies(MOVIES, '', null)).toHaveLength(3);
  });

  it('finds movies by title, director or actor, ignoring upper/lower case', () => {
    expect(filterMovies(MOVIES, 'hexed', null).map((m) => m.id)).toEqual(['m2']);
    expect(filterMovies(MOVIES, 'VILLENEUVE', null).map((m) => m.id)).toEqual(['m1']);
    expect(filterMovies(MOVIES, 'harbour', null).map((m) => m.id)).toEqual(['m3']);
  });

  it('combines the search text with the category', () => {
    expect(filterMovies(MOVIES, '', 'Comedy').map((m) => m.id)).toEqual(['m2', 'm3']);
    expect(filterMovies(MOVIES, 'hexed', 'Action')).toEqual([]);
  });

  it('splits movies into now showing and coming soon', () => {
    const { nowShowing, comingSoon, featured } = splitByStatus(MOVIES);
    expect(nowShowing.map((m) => m.id)).toEqual(['m2', 'm3']);
    expect(comingSoon.map((m) => m.id)).toEqual(['m1']);
    expect(featured?.id).toBe('m3');
  });
});
