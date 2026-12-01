export interface TrailerVideo {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
}

export class TrailerError extends Error {}

const SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';

export function buildTrailerQuery(title: string, year: number): string {
  return `${title} ${year} official trailer`;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

export async function findTrailer(title: string, year: number): Promise<TrailerVideo> {
  const key = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;
  if (!key) throw new TrailerError('Trailers are not set up yet (missing YouTube API key).');

  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    maxResults: '1',
    videoEmbeddable: 'true',
    q: buildTrailerQuery(title, year),
    key,
  });

  let response: Response;
  try {
    response = await fetch(`${SEARCH_URL}?${params.toString()}`);
  } catch {
    throw new TrailerError('No internet connection. Check your connection and try again.');
  }

  if (response.status === 403) throw new TrailerError('Trailer search limit reached for today. Try again tomorrow.');
  if (response.status === 400) throw new TrailerError('The YouTube API key is not valid.');
  if (!response.ok) throw new TrailerError('Could not load the trailer. Please try again.');

  const body = await response.json();
  const item = body?.items?.[0];
  if (!item?.id?.videoId) throw new TrailerError('No trailer found for this movie.');

  return {
    id: item.id.videoId,
    title: decodeEntities(item.snippet?.title ?? title),
    channel: decodeEntities(item.snippet?.channelTitle ?? ''),
    thumbnail: item.snippet?.thumbnails?.high?.url ?? item.snippet?.thumbnails?.default?.url ?? '',
  };
}

export function trailerUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
