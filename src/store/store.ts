import { configureStore } from '@reduxjs/toolkit';
import moviesReducer from '../features/moviesSlice';
import favoritesReducer, { loadFavoritesFromStorage } from '../features/favoritesSlice';
import { localStorageMiddleware } from '../middleware/localStorageMiddleware';

export const store = configureStore({
  reducer: {
    movies: moviesReducer,
    favorites: favoritesReducer,
  },
  preloadedState: {
    favorites: { items: loadFavoritesFromStorage() },
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(localStorageMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
