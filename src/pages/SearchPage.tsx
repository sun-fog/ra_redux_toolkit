import { useCallback, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchMovies } from '../features/moviesSlice';
import { hasCyrillic, transliterate } from '../lib/translit';
import { getErrorMessage } from '../lib/errors';
import SearchBar from '../components/SearchBar';
import MovieCard from '../components/MovieCard';
import MovieCardSkeleton from '../components/MovieCardSkeleton';
import ErrorBox from '../components/Error';

export default function SearchPage() {
  const dispatch = useAppDispatch();
  const { query, results, totalResults, searchStatus, searchError } =
    useAppSelector((state) => state.movies);
  const [term, setTerm] = useState('');

  const performSearch = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      if (trimmed) dispatch(fetchMovies(trimmed));
    },
    [dispatch],
  );

  // Живой поиск с дебаунсом 500 мс
  useEffect(() => {
    const trimmed = term.trim();
    if (trimmed.length < 2 || trimmed === query) return;
    const timer = setTimeout(() => performSearch(trimmed), 500);
    return () => clearTimeout(timer);
  }, [term, query, performSearch]);

  const showHint = hasCyrillic(term) && term.trim().length >= 2;

  return (
    <main className="page">
      <h1>Поиск фильмов</h1>
      <p className="page-subtitle">Введите название фильма или сериала</p>

      <SearchBar value={term} onChange={setTerm} onSubmit={() => performSearch(term)} />

      {showHint && (
        <p className="translit-hint">
          OMDb не понимает кириллицу — ищем как «{transliterate(term.trim())}»
        </p>
      )}

      {searchStatus === 'idle' && (
        <p className="empty-state">
          Начните вводить название — результаты появятся здесь.
        </p>
      )}

      {searchStatus === 'loading' && (
        <div className="grid">
          {Array.from({ length: 8 }, (_, index) => (
            <MovieCardSkeleton key={index} />
          ))}
        </div>
      )}

      {searchStatus === 'failed' && (
        <ErrorBox
          message={getErrorMessage(searchError)}
          onRetry={() => performSearch(term)}
        />
      )}

      {searchStatus === 'succeeded' && results.length === 0 && (
        <p className="empty-state">Фильмы не найдены. Попробуйте изменить запрос.</p>
      )}

      {searchStatus === 'succeeded' && results.length > 0 && (
        <>
          <p className="results-count">Найдено: {totalResults}</p>
          <div className="grid">
            {results.map((movie) => (
              <MovieCard key={movie.imdbID} movie={movie} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
