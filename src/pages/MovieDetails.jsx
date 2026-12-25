import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import useRelated from "../hooks/useRelated";
import useFavorites from "../hooks/useFavorites";
import HeartIcon from "../components/HeartIcon";
import MovieCard from "../components/MovieCard";
import MovieRow from "../components/MovieRow";
import "../styles/details.css";
import ErrorState from "../components/ErrorState";

const API_KEY = import.meta.env.VITE_TMDB_KEY;
const IMG = "https://image.tmdb.org/t/p/";

function Details({ id }) {
  const [movie, setMovie] = useState(null);
  const [error, setError] = useState(false);
  const { favorites, toggleFavorite } = useFavorites();
  const related = useRelated(movie);
  const dialogRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch(
      `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&append_to_response=credits,videos,keywords`,
    )
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then(setMovie)
      .catch(() => setError(true));
  }, [id]);

  if (error) {
    return <ErrorState message="Couldn't load this movie." />;
  }
  if (!movie) return <p className="empty-state">Loading...</p>;

  const info = { ...movie };
  delete info.credits;
  delete info.videos;
  delete info.keywords;
  const { credits, videos } = movie;
  const saved = favorites.some((f) => f.id === movie.id);
  const clips = videos.results.filter((v) => v.site === "YouTube");
  const trailer =
    clips.find((v) => v.type === "Trailer") ||
    clips.find((v) => v.type === "Teaser");
  const meta = [
    movie.release_date?.slice(0, 4),
    movie.runtime && `${movie.runtime} min`,
  ].filter(Boolean);

  function openTrailer() {
    setPlaying(true);
    dialogRef.current.showModal();
  }

  return (
    <div className="md">
      <header
        style={
          movie.backdrop_path
            ? {
                backgroundImage: `linear-gradient(0deg, var(--bg), transparent 60%), linear-gradient(90deg, var(--bg), rgba(10,10,12,0.5)), url(${IMG}w1280${movie.backdrop_path})`,
              }
            : undefined
        }
      >
        {movie.poster_path && (
          <img
            className="md-poster"
            src={`${IMG}w500${movie.poster_path}`}
            alt={movie.title}
          />
        )}
        <div>
          <div className="meta">
            <span>
              <b>★</b>{" "}
              {movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
            </span>
            {meta.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
          <h1>{movie.title}</h1>
          <div className="chips">
            {movie.genres.map((g) => (
              <span key={g.id}>{g.name}</span>
            ))}
          </div>
          <p>{movie.overview || "No overview available."}</p>
          <div className="actions">
            <button
              type="button"
              className="btn primary"
              onClick={openTrailer}
              disabled={!trailer}
            >
              {trailer ? "▶ Watch trailer" : "No trailer yet"}
            </button>
            <button
              type="button"
              className="btn"
              aria-pressed={saved}
              onClick={() => toggleFavorite(info)}
            >
              <HeartIcon filled={saved} />{" "}
              {saved ? "In favorites" : "Add to favorites"}
            </button>
          </div>
        </div>
      </header>

      {credits.cast.length > 0 && (
        <MovieRow title="Cast">
          {credits.cast.slice(0, 15).map((p) => (
            <Link key={p.credit_id} to={`/person/${p.id}`} className="actor">
              {p.profile_path ? (
                <img
                  src={`${IMG}w185${p.profile_path}`}
                  alt={p.name}
                  loading="lazy"
                />
              ) : (
                <span>{p.name[0]}</span>
              )}
              <strong>{p.name}</strong>
              <small>{p.character}</small>
            </Link>
          ))}
        </MovieRow>
      )}

      {related === null && (
        <MovieRow title="More like this">
          <ErrorState />
        </MovieRow>
      )}

      {related?.length > 0 && (
        <MovieRow title="More like this">
          {related.map((m) => (
            <MovieCard
              key={m.id}
              movie={m}
              isFavorite={favorites.some((f) => f.id === m.id)}
              onToggle={toggleFavorite}
            />
          ))}
        </MovieRow>
      )}

      {trailer && (
        <dialog
          ref={dialogRef}
          className="trailer"
          aria-label="Trailer"
          onClose={() => setPlaying(false)}
        >
          <form method="dialog">
            <button className="btn">Close</button>
          </form>
          {playing && (
            <iframe
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
              title={`${movie.title} trailer`}
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          )}
        </dialog>
      )}
    </div>
  );
}

function MovieDetails() {
  const { id } = useParams();
  return <Details key={id} id={id} />;
}

export default MovieDetails;
