const API_KEY = import.meta.env.VITE_OMDB_API_KEY ?? '64405bd2';
const BASE_URL = 'https://www.omdbapi.com/';

export interface MovieSearchResult {
  imdbID: string;
  Title: string;
  Year: string;
  Type: string;
  Poster: string;
}

export interface Rating {
  Source: string;
  Value: string;
}

export interface MovieDetails extends MovieSearchResult {
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Ratings: Rating[];
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  DVD?: string;
  BoxOffice?: string;
  Production?: string;
  Website?: string;
  Response: string;
}

export interface SearchResponse {
  Search?: MovieSearchResult[];
  totalResults?: string;
  Response: string;
  Error?: string;
}

/** Коды ошибок, понятные приложению: 'network' или текст ошибки OMDb. */
export class OmdbError extends Error {}

interface OmdbEnvelope {
  Response?: string;
  Error?: string;
}

async function request<T extends OmdbEnvelope>(
  params: Record<string, string>,
): Promise<T> {
  const url = new URL(BASE_URL);
  url.searchParams.set('apikey', API_KEY);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new OmdbError('network');
  }

  if (!response.ok) {
    throw new OmdbError('network');
  }

  const data = (await response.json()) as T;
  if (data.Response === 'False') {
    throw new OmdbError(data.Error ?? 'unknown');
  }
  return data;
}

export function searchMovies(query: string): Promise<SearchResponse> {
  return request<SearchResponse>({ s: query });
}

export function getMovieDetails(imdbID: string): Promise<MovieDetails> {
  return request<MovieDetails>({ i: imdbID, plot: 'full' });
}
