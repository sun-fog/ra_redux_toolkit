import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../store/store';
import type { MovieSearchResult } from '../api/omdb';

export type FavoriteMovie = Pick<
  MovieSearchResult,
  'imdbID' | 'Title' | 'Year' | 'Type' | 'Poster'
>;

export const FAVORITES_STORAGE_KEY = 'ra-redux-movie-search:favorites';

interface FavoritesState {
  items: FavoriteMovie[];
}

const initialState: FavoritesState = { items: [] };

export function loadFavoritesFromStorage(): FavoriteMovie[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FavoriteMovie =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as FavoriteMovie).imdbID === 'string',
    );
  } catch {
    return [];
  }
}

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavorite(state, action: PayloadAction<FavoriteMovie>) {
      const index = state.items.findIndex(
        (item) => item.imdbID === action.payload.imdbID,
      );
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.push(action.payload);
      }
    },
    removeFavorite(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.imdbID !== action.payload);
    },
    clearFavorites(state) {
      state.items = [];
    },
  },
});

export const { toggleFavorite, removeFavorite, clearFavorites } =
  favoritesSlice.actions;

export const selectFavorites = (state: RootState) => state.favorites.items;

export const selectFavoriteIds = createSelector(
  selectFavorites,
  (items) => items.map((item) => item.imdbID),
);

/** Фабрика мемоизированного селектора: используем через useMemo в компоненте. */
export const makeSelectIsFavorite = () =>
  createSelector(
    [selectFavorites, (_state: RootState, imdbID: string) => imdbID],
    (items, imdbID) => items.some((item) => item.imdbID === imdbID),
  );

export default favoritesSlice.reducer;
