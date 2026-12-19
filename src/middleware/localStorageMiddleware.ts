import type { Middleware } from '@reduxjs/toolkit';
import {
  clearFavorites,
  FAVORITES_STORAGE_KEY,
  removeFavorite,
  toggleFavorite,
} from '../features/favoritesSlice';

const FAVORITE_ACTIONS = new Set([
  toggleFavorite.type,
  removeFavorite.type,
  clearFavorites.type,
]);

/** Сохраняет избранное в localStorage после каждого изменения. */
export const localStorageMiddleware: Middleware =
  (storeApi) => (next) => (action) => {
    const result = next(action);
    if (FAVORITE_ACTIONS.has(action.type)) {
      try {
        localStorage.setItem(
          FAVORITES_STORAGE_KEY,
          JSON.stringify(storeApi.getState().favorites.items),
        );
      } catch {
        // localStorage может быть недоступен — сохранение пропускаем
      }
    }
    return result;
  };
