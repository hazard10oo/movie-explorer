import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_KEY = import.meta.env.VITE_TMDB_KEY;

function SearchOverlay({ onClose }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState({ query: "", movies: [], error: false });
  const dialogRef = useRef(null);
  const navigate = useNavigate();

  const query = text.trim();
  const loading = query !== "" && result.query !== query;

  // showModal() traps focus inside the dialog and restores it on close
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = "";
    };
  }, []);

  // debounce: wait until the user stops typing
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();

    const timer = setTimeout(() => {
      fetch(
        `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`,
        { signal: controller.signal },
      )
        .then((res) => {
          if (!res.ok) throw new Error("Search failed");
          return res.json();
        })
        .then((data) =>
          setResult({ query, movies: data.results.slice(0, 8), error: false }),
        )
        .catch((err) => {
          if (err.name !== "AbortError") {
            setResult({ query, movies: [], error: true });
          }
        });
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!query) return;
    navigate(`/?q=${encodeURIComponent(query)}`);
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="search-overlay"
      aria-label="Search movies"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="search-box">
        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            type="text"
            aria-label="Search movies"
            placeholder="Search movies..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="button" className="search-close" onClick={onClose}>
            Close
          </button>
        </form>

        <div aria-live="polite">
          {loading && <p className="search-status">Searching...</p>}
          {!loading && query && result.error && (
            <p className="search-status">Search failed. Try typing again.</p>
          )}
          {!loading && query && !result.error && result.movies.length === 0 && (
            <p className="search-status">No movies found.</p>
          )}
        </div>

        {!loading && query && (
          <ul className="search-results">
            {result.movies.map((movie) => (
              <li key={movie.id}>
                <Link to={`/movie/${movie.id}`} onClick={onClose}>
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                      alt=""
                    />
                  ) : (
                    <span className="search-thumb" />
                  )}
                  <span>
                    <strong>{movie.title}</strong>
                    <small>{movie.release_date?.slice(0, 4)}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}

export default SearchOverlay;
