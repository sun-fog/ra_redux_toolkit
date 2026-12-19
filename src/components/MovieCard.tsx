import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  selectFavoriteIds,
  toggleFavorite,
  type FavoriteMovie,
} from '../features/favoritesSlice';
import { type MovieSearchResult } from '../api/omdb';
import { typeLabel } from '../lib/labels';

function toFavorite(movie: MovieSearchResult): FavoriteMovie {
  return {
    imdbID: movie.imdbID,
    Title: movie.Title,
    Year: movie.Year,
    Type: movie.Type,
    Poster: movie.Poster,
  };
}

interface MovieCardProps {
  movie: MovieSearchResult;
  onRemove?: (imdbID: string) => void;
}

export default function MovieCard({ movie, onRemove }: MovieCardProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isFavorite = useAppSelector((state) =>
    selectFavoriteIds(state).includes(movie.imdbID),
  );

  return (
    <article
      className="movie-card"
      onClick={() => navigate('/movie/' + movie.imdbID)}
    >
      <div className="poster">
        {movie.Poster !== 'N/A' ? (
          <img src={movie.Poster} alt={movie.Title} loading="lazy" />
        ) : (
          <div className="poster-placeholder">🎬</div>
        )}
        <button
          type="button"
          className={isFavorite ? 'favorite-btn active' : 'favorite-btn'}
          title={isFavorite ? 'Убрать из избранного' : 'В избранное'}
          onClick={(event) => {
            event.stopPropagation();
            if (onRemove) {
              onRemove(movie.imdbID);
            } else {
              dispatch(toggleFavorite(toFavorite(movie)));
            }
          }}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      </div>
      <div className="card-body">
        <h3>{movie.Title}</h3>
        <p className="card-meta">
          <span>{movie.Year}</span>
          <span className="card-type">{typeLabel(movie.Type)}</span>
        </p>
      </div>
    </article>
  );
}
