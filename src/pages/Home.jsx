import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useFavorites from "../hooks/useFavorites";
import MovieCard from "../components/MovieCard";
import MovieRow from "../components/MovieRow";
import { upcomingPath } from "../utils";
import Hero from "../components/Hero";
import ErrorState from "../components/ErrorState";

const API_KEY = import.meta.env.VITE_TMDB_KEY;
const TILES = [
  [28, "Action", "#7f1d1d"],
  [35, "Comedy", "#7c5a1c"],
  [18, "Drama", "#4c1d7a"],
  [27, "Horror", "#3b0d0d"],
  [878, "Sci-Fi", "#1e4a7a"],
  [16, "Animation", "#1b7a5a"],
  [53, "Thriller", "#3b3b5c"],
];

function useTmdb(path) {
  const [state, setState] = useState({ data: null, error: false });

  useEffect(() => {
    const join = path.includes("?") ? "&" : "?";
    let ignore = false;
    fetch(`https://api.themoviedb.org/3/${path}${join}api_key=${API_KEY}`)
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => !ignore && setState({ data, error: false }))
      .catch(() => !ignore && setState({ data: null, error: true }));
    return () => {
      ignore = true;
    };
  }, [path]);

  return state;
}

function GenreTile({ id, name, color, index }) {
  const { data } = useTmdb(
    `discover/movie?with_genres=${id}&sort_by=popularity.desc`,
  );
  const movies = data?.results.filter((m) => m.backdrop_path) || [];
  const path = movies[index % movies.length]?.backdrop_path;
  const image = path ? `, url(https://image.tmdb.org/t/p/w500${path})` : "";

  return (
    <Link
      to={`/genre/${id}`}
      className="tile"
      style={{
        backgroundImage: `linear-gradient(135deg, ${color}cc, rgba(10,10,12,0.35))${image}`,
      }}
    >
      <strong>{name}</strong>
      <small>Explore ›</small>
    </Link>
  );
}

function SearchResults({ query }) {
  const { data, error } = useTmdb(
    `search/movie?query=${encodeURIComponent(query)}`,
  );
  const { favorites, toggleFavorite } = useFavorites();

  return (
    <div className="genre-page">
      <h2 className="page-title">Results for "{query}"</h2>
      {error && <ErrorState />}
      {!data && !error && <p>Loading...</p>}
      {data?.results.length === 0 && <p>No movies found</p>}
      <div className="movies-grid">
        {data?.results.map((m) => (
          <MovieCard
            key={m.id}
            movie={m}
            isFavorite={favorites.some((f) => f.id === m.id)}
            onToggle={toggleFavorite}
          />
        ))}
      </div>
    </div>
  );
}

function Landing() {
  const [period, setPeriod] = useState("day");
  const popular = useTmdb(`trending/movie/${period}`);
  const week = useTmdb("trending/movie/week");
  const rated = useTmdb("movie/top_rated");
  const upcoming = useTmdb(upcomingPath());
  const genres = useTmdb("genre/movie/list");
  const { favorites, toggleFavorite } = useFavorites();

  const card = (m) => (
    <MovieCard
      key={m.id}
      movie={m}
      isFavorite={favorites.some((f) => f.id === m.id)}
      onToggle={toggleFavorite}
    />
  );
  const trending = week.data?.results || [];
  const soon = (upcoming.data?.results || []).filter((m) => m.backdrop_path);

  if (week.error) return <ErrorState />;

  return (
    <div className="home">
      <Hero
        movies={trending.filter((m) => m.backdrop_path).slice(0, 5)}
        genres={genres.data?.genres || []}
        favorites={favorites}
        onToggle={toggleFavorite}
      />

      <MovieRow
        title="Popular now"
        seeAll={period === "day" ? "/list/today" : "/list/week"}
        extra={
          <div className="segment">
            {[
              ["day", "Today"],
              ["week", "This week"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                aria-pressed={period === value}
                onClick={() => setPeriod(value)}
              >
                {label}
              </button>
            ))}
          </div>
        }
      >
        {popular.error ? <ErrorState /> : popular.data?.results.map(card)}
      </MovieRow>

      <MovieRow title="Top 10 this week" seeAll="/list/week">
        {trending.slice(0, 10).map((m, i) => (
          <div className="ranked" key={m.id}>
            <span>{i + 1}</span>
            {card(m)}
          </div>
        ))}
      </MovieRow>

      <MovieRow title="Browse by genre">
        {TILES.map(([id, name, color], i) => (
          <GenreTile key={id} id={id} name={name} color={color} index={i} />
        ))}
      </MovieRow>

      <MovieRow title="Top rated" seeAll="/list/top-rated">
        {rated.error ? <ErrorState /> : rated.data?.results.map(card)}
      </MovieRow>

      {upcoming.error && (
        <MovieRow title="Coming soon">
          <ErrorState />
        </MovieRow>
      )}

      {soon.length > 0 && (
        <MovieRow title="Coming soon" seeAll="/list/coming-soon">
          {soon.map((m) => (
            <div className="wide" key={m.id}>
              <Link to={`/movie/${m.id}`}>
                <img
                  src={`https://image.tmdb.org/t/p/w780${m.backdrop_path}`}
                  alt={m.title}
                  loading="lazy"
                />
                <strong>{m.title}</strong>
              </Link>
              <span className="badge">COMING SOON</span>
            </div>
          ))}
        </MovieRow>
      )}
    </div>
  );
}

function Home() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  return query ? <SearchResults key={query} query={query} /> : <Landing />;
}

export default Home;
