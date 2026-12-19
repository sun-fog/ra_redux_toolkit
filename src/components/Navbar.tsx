import { NavLink } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { selectFavorites } from '../features/favoritesSlice';

export default function Navbar() {
  const favoritesCount = useAppSelector((state) => selectFavorites(state).length);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="logo">
          🎬 <span>Movie<em>Search</em></span>
        </NavLink>
        <nav>
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Поиск
          </NavLink>
          <NavLink
            to="/favorites"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Избранное
            {favoritesCount > 0 && <span className="badge">{favoritesCount}</span>}
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
