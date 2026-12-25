import { Fragment, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import useFavorites from "../hooks/useFavorites";
import MovieCard from "./MovieCard";
import ErrorState from "./ErrorState";

const API_KEY = import.meta.env.VITE_TMDB_KEY;

function Grid({ path, page, onPage }) {
  const [state, setState] = useState({ data: null, error: false });
  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => {
    window.scrollTo(0, 0);
    let ignore = false;
    const join = path.includes("?") ? "&" : "?";
    fetch(
      `https://api.themoviedb.org/3/${path}${join}api_key=${API_KEY}&page=${page}`,
    )
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => !ignore && setState({ data, error: false }))
      .catch(() => !ignore && setState({ data: null, error: true }));
    return () => {
      ignore = true;
    };
  }, [path, page]);

  if (state.error) return <ErrorState />;
  if (!state.data) return <p>Loading...</p>;

  // TMDB doesn't serve pages after 500
  const last = Math.min(state.data.total_pages, 500);
  const start = Math.max(1, Math.min(page - 1, last - 2));
  const near = [start, start + 1, start + 2].filter((n) => n <= last);
  const items = [...new Set([1, ...near, last])];

  return (
    <>
      <div className="movies-grid">
        {state.data.results.map((m) => (
          <MovieCard
            key={m.id}
            movie={m}
            isFavorite={favorites.some((f) => f.id === m.id)}
            onToggle={toggleFavorite}
          />
        ))}
      </div>

      {last > 1 && (
        <nav className="pagination" aria-label="Pages">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          >
            ‹ Prev
          </button>
          {items.map((n, i) => (
            <Fragment key={n}>
              {i > 0 && n - items[i - 1] > 1 && <span>…</span>}
              <button
                type="button"
                aria-current={n === page ? "page" : undefined}
                onClick={() => onPage(n)}
              >
                {n}
              </button>
            </Fragment>
          ))}
          <button
            type="button"
            disabled={page >= last}
            onClick={() => onPage(page + 1)}
          >
            Next ›
          </button>
        </nav>
      )}
    </>
  );
}

function PagedMovies({ title, path }) {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;

  return (
    <div className="genre-page">
      <h1 className="page-title">{title}</h1>
      <Grid
        key={`${path}-${page}`}
        path={path}
        page={page}
        onPage={(n) => setParams({ page: n })}
      />
    </div>
  );
}

export default PagedMovies;
