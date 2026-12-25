import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import SearchIcon from "./SearchIcon";
import HeartIcon from "./HeartIcon";
import SearchOverlay from "./SearchOverlay";
import "../styles/navbar.css";

const API_KEY = import.meta.env.VITE_TMDB_KEY;
const FEATURED = ["Action", "Comedy", "Drama", "Horror"];

function Navbar() {
  const [genres, setGenres] = useState([]);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const headerRef = useRef(null);
  const moreRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load genres");
        return res.json();
      })
      .then((data) => setGenres(data.genres))
      .catch(() => setGenres([]));
  }, []);

  useEffect(() => {
    function handleOutside(e) {
      if (!moreRef.current?.contains(e.target)) setMoreOpen(false);
      if (!headerRef.current?.contains(e.target)) setMenuOpen(false);
    }

    function handleEscape(e) {
      if (e.key === "Escape") {
        setMoreOpen(false);
        setMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const featured = FEATURED.map((name) =>
    genres.find((g) => g.name === name),
  ).filter(Boolean);
  const others = genres.filter((g) => !FEATURED.includes(g.name));
  const moreActive = others.some((g) => pathname === `/genre/${g.id}`);

  function closeMenus() {
    setMoreOpen(false);
    setMenuOpen(false);
  }

  return (
    <header className="navbar" ref={headerRef}>
      <button
        type="button"
        className="icon-btn menu-btn"
        aria-label="Menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        ☰
      </button>

      <Link to="/" className="navbar-logo" onClick={closeMenus}>
        Movie<span>Explorer</span>
      </Link>

      <nav className="navbar-links">
        <NavLink to="/" end className="nav-link">
          Home
        </NavLink>

        {featured.map((genre) => (
          <NavLink
            key={genre.id}
            to={`/genre/${genre.id}`}
            className="nav-link"
          >
            {genre.name}
          </NavLink>
        ))}

        <div className="more" ref={moreRef}>
          <button
            type="button"
            className={`nav-link ${moreActive ? "active" : ""}`}
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen(!moreOpen)}
          >
            More
          </button>

          {moreOpen && (
            <div className="more-menu">
              {others.map((genre) => (
                <NavLink
                  key={genre.id}
                  to={`/genre/${genre.id}`}
                  onClick={closeMenus}
                >
                  {genre.name}
                </NavLink>
              ))}
            </div>
          )}
        </div>
      </nav>

      <div className="navbar-actions">
        <button
          type="button"
          className="icon-btn"
          aria-label="Search"
          onClick={() => {
            closeMenus();
            setSearchOpen(true);
          }}
        >
          <SearchIcon />
        </button>

        <NavLink
          to="/favorites"
          className="icon-btn"
          aria-label="Favorites"
          onClick={closeMenus}
        >
          <HeartIcon />
        </NavLink>
      </div>

      {menuOpen && (
        <nav className="mobile-menu">
          <NavLink to="/" end onClick={closeMenus}>
            Home
          </NavLink>
          {genres.map((genre) => (
            <NavLink
              key={genre.id}
              to={`/genre/${genre.id}`}
              onClick={closeMenus}
            >
              {genre.name}
            </NavLink>
          ))}
        </nav>
      )}

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </header>
  );
}

export default Navbar;
