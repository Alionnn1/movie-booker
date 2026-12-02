import { useEffect, useState } from 'react';
import { getMovieImages, MovieImages } from '../services/tmdbApi';

const EMPTY: MovieImages = { poster: null, backdrop: null };

export function useMovieImages(tmdbId: number | null | undefined): MovieImages {
  const [images, setImages] = useState<MovieImages>(EMPTY);

  useEffect(() => {
    if (!tmdbId) {
      setImages(EMPTY);
      return;
    }
    let active = true;
    getMovieImages(tmdbId).then((result) => {
      if (active) setImages(result);
    });
    return () => {
      active = false;
    };
  }, [tmdbId]);

  return images;
}
