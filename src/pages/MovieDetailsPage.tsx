import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchMovieDetails } from '../features/moviesSlice';
import {
  makeSelectIsFavorite,
  toggleFavorite,
  type FavoriteMovie,
} from '../features/favoritesSlice';
import type { MovieDetails } from '../api/omdb';
import { getErrorMessage } from '../lib/errors';
import { typeLabel } from '../lib/labels';
import ErrorBox from '../components/Error';
import DetailsSkeleton from '../components/DetailsSkeleton';

function toFavorite(movie: MovieDetails): FavoriteMovie {
  return {
    imdbID: movie.imdbID,
    Title: movie.Title,
    Year: movie.Year,
    Type: movie.Type,
    Poster: movie.Poster,
  };
}

function ratingSource(source: string): string {
  if (source.includes('Internet Movie Database')) return 'IMDb';
  if (source.includes('Rotten Tomatoes')) return 'Rotten Tomatoes';
  if (source.includes('Metacritic')) return 'Metacritic';
  return source;
}

const FIELD_LABELS: Array<[keyof MovieDetails, string]> = [
  ['Genre', 'Жанр'],
  ['Released', 'Премьера'],
  ['Runtime', 'Продолжительность'],
  ['Director', 'Режиссёр'],
  ['Writer', 'Сценарий'],
  ['Actors', 'В ролях'],
  ['Country', 'Страна'],
  ['Language', 'Язык'],
  ['Rated', 'Возрастной рейтинг'],
  ['Awards', 'Награды'],
  ['BoxOffice', 'Сборы'],
];

export default function MovieDetailsPage() {
  const { imdbID = '' } = useParams<{ imdbID: string }>();
  const dispatch = useAppDispatch();

  const movie = useAppSelector((state) =>
    imdbID ? state.movies.details[imdbID] : undefined,
  );
  const status = useAppSelector(
    (state) => (imdbID ? state.movies.detailsStatus[imdbID] : undefined) ?? 'idle',
  );
  const error = useAppSelector((state) =>
    imdbID ? state.movies.detailsError[imdbID] : undefined,
  );
  const selectIsFavorite = useMemo(makeSelectIsFavorite, []);
  const isFavorite = useAppSelector((state) => selectIsFavorite(state, imdbID));

  useEffect(() => {
    if (imdbID && status === 'idle') {
      dispatch(fetchMovieDetails(imdbID));
    }
  }, [imdbID, status, dispatch]);

  if (!imdbID) {
    return <ErrorBox message="Фильм не найден." />;
  }

  if (status === 'failed') {
    return (
      <ErrorBox
        message={
          error ? getErrorMessage(error) : 'Не удалось загрузить данные о фильме.'
        }
        onRetry={() => dispatch(fetchMovieDetails(imdbID))}
      />
    );
  }

  if (!movie) {
    return <DetailsSkeleton />;
  }

  const fields = FIELD_LABELS.filter(([key]) => {
    const value = movie[key];
    return value !== '' && value !== 'N/A';
  });

  return (
    <main className="page details">
      <Link to="/" className="back-link">
        ← К поиску
      </Link>

      <div className="details-layout">
        <div className="details-poster">
          {movie.Poster !== 'N/A' ? (
            <img src={movie.Poster} alt={movie.Title} />
          ) : (
            <div className="poster-placeholder">🎬</div>
          )}
        </div>

        <div className="details-info">
          <h1>{movie.Title}</h1>

          <p className="details-meta">
            {movie.Year} · {typeLabel(movie.Type)}
            {movie.Runtime !== '' && movie.Runtime !== 'N/A' ? ' · ' + movie.Runtime : ''}
          </p>

          {movie.Ratings.length > 0 && (
            <div className="ratings">
              {movie.Ratings.map((rating) => (
                <span key={rating.Source} className="rating-badge">
                  {ratingSource(rating.Source)}: {rating.Value}
                </span>
              ))}
            </div>
          )}

          <div className="details-actions">
            {isFavorite ? (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => dispatch(toggleFavorite(toFavorite(movie)))}
              >
                ★ Убрать из избранного
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => dispatch(toggleFavorite(toFavorite(movie)))}
              >
                ☆ В избранное
              </button>
            )}
          </div>

          <dl className="details-fields">
            {fields.map(([key, label]) => (
              <div key={key} className="field">
                <dt>{label}</dt>
                <dd>{movie[key]}</dd>
              </div>
            ))}
          </dl>

          {movie.Plot !== '' && movie.Plot !== 'N/A' && (
            <section className="plot">
              <h2>Сюжет</h2>
              <p>{movie.Plot}</p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
