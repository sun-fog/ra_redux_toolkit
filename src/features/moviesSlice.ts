import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type { RootState } from '../store/store';
import {
  getMovieDetails,
  OmdbError,
  searchMovies,
  type MovieDetails,
  type MovieSearchResult,
} from '../api/omdb';
import { transliterate } from '../lib/translit';

export type Status = 'idle' | 'loading' | 'succeeded' | 'failed';

interface MoviesState {
  query: string;
  results: MovieSearchResult[];
  totalResults: number;
  searchStatus: Status;
  searchError: string | null;
  details: Record<string, MovieDetails>;
  detailsStatus: Record<string, Status>;
  detailsError: Record<string, string>;
}

const initialState: MoviesState = {
  query: '',
  results: [],
  totalResults: 0,
  searchStatus: 'idle',
  searchError: null,
  details: {},
  detailsStatus: {},
  detailsError: {},
};

interface SearchPayload {
  query: string;
  results: MovieSearchResult[];
  totalResults: number;
}

interface DetailsPayload {
  imdbID: string;
  movie: MovieDetails;
}

export const fetchMovies = createAsyncThunk<
  SearchPayload,
  string,
  { rejectValue: string }
>('movies/fetchMovies', async (query, { rejectWithValue }) => {
  // OMDb не понимает кириллицу, поэтому запрос транслитерируем в латиницу
  try {
    const data = await searchMovies(transliterate(query));
    return {
      query,
      results: data.Search ?? [],
      totalResults: Number(data.totalResults ?? '0'),
    };
  } catch (err) {
    return rejectWithValue(err instanceof OmdbError ? err.message : 'network');
  }
});

export const fetchMovieDetails = createAsyncThunk<
  DetailsPayload,
  string,
  { rejectValue: string }
>('movies/fetchMovieDetails', async (imdbID, { getState, rejectWithValue }) => {
  // Кеш: если фильм уже загружен, не дёргаем сеть повторно
  const cached = (getState() as RootState).movies.details[imdbID];
  if (cached) return { imdbID, movie: cached };
  try {
    const movie = await getMovieDetails(imdbID);
    return { imdbID, movie };
  } catch (err) {
    return rejectWithValue(err instanceof OmdbError ? err.message : 'network');
  }
});

const moviesSlice = createSlice({
  name: 'movies',
  initialState,
  reducers: {
    setQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    clearSearch(state) {
      state.query = '';
      state.results = [];
      state.totalResults = 0;
      state.searchStatus = 'idle';
      state.searchError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovies.pending, (state) => {
        state.searchStatus = 'loading';
        state.searchError = null;
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        state.searchStatus = 'succeeded';
        state.query = action.payload.query;
        state.results = action.payload.results;
        state.totalResults = action.payload.totalResults;
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        state.searchStatus = 'failed';
        state.searchError = action.payload ?? 'network';
        state.results = [];
        state.totalResults = 0;
      })
      .addCase(fetchMovieDetails.pending, (state, action) => {
        state.detailsStatus[action.meta.arg] = 'loading';
        delete state.detailsError[action.meta.arg];
      })
      .addCase(fetchMovieDetails.fulfilled, (state, action) => {
        state.detailsStatus[action.payload.imdbID] = 'succeeded';
        state.details[action.payload.imdbID] = action.payload.movie;
      })
      .addCase(fetchMovieDetails.rejected, (state, action) => {
        state.detailsStatus[action.meta.arg] = 'failed';
        state.detailsError[action.meta.arg] = action.payload ?? 'network';
      });
  },
});

export const { setQuery, clearSearch } = moviesSlice.actions;
export default moviesSlice.reducer;
