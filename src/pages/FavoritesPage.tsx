import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  clearFavorites,
  removeFavorite,
  selectFavorites,
} from '../features/favoritesSlice';
import MovieCard from '../components/MovieCard';

export default function FavoritesPage() {
  const dispatch = useAppDispatch();
  const favorites = useAppSelector(selectFavorites);

  return (
    <main className="page">
      <div className="page-header">
        <h1>Избранное</h1>
        {favorites.length > 0 && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => dispatch(clearFavorites())}
          >
            Очистить всё
          </button>
        )}
      </div>

      {favorites.length === 0 ? (
        <p className="empty-state">
          В избранном пока пусто. Добавьте фильмы из поиска — они сохранятся даже
          после перезагрузки страницы.
        </p>
      ) : (
        <div className="grid">
          {favorites.map((movie) => (
            <MovieCard
              key={movie.imdbID}
              movie={movie}
              onRemove={(id) => dispatch(removeFavorite(id))}
            />
          ))}
        </div>
      )}
    </main>
  );
}
