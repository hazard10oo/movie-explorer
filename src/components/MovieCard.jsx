import { Link } from "react-router-dom";
import HeartIcon from "./HeartIcon";
import "../styles/home.css";

function MovieCard({ movie, isFavorite, onToggle }) {
  return (
    <div className="poster">
      <Link to={`/movie/${movie.id}`}>
        {movie.poster_path && (
          <img
            src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
            alt={movie.title}
            loading="lazy"
          />
        )}
        <h3>{movie.title}</h3>
      </Link>
      <span className="pill-rating">
        <b>★</b> {movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
      </span>
      <button
        type="button"
        className={`heart ${isFavorite ? "on" : ""}`}
        aria-label="Toggle favorite"
        aria-pressed={isFavorite}
        onClick={() => onToggle(movie)}
      >
        <HeartIcon filled={isFavorite} />
      </button>
    </div>
  );
}

export default MovieCard;
