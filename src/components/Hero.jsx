import { useState } from "react";
import { Link } from "react-router-dom";
import HeartIcon from "./HeartIcon";

function Hero({ movies, genres, favorites, onToggle }) {
  const [index, setIndex] = useState(0);
  const movie = movies[index % movies.length];
  if (!movie) return null;

  const count = movies.length;
  const next = [0, 1, 2].map((n) => (index + n) % count);
  const saved = favorites.some((f) => f.id === movie.id);
  const image = (m, size) =>
    `https://image.tmdb.org/t/p/${size}${m.backdrop_path}`;

  // moves to the next movie when the yellow line is full
  const timer = (
    <i
      key={index}
      className="timer"
      onAnimationEnd={() => setIndex((index + 1) % count)}
    />
  );

  function handleKey(e) {
    if (e.key === "ArrowRight") setIndex((index + 1) % count);
    if (e.key === "ArrowLeft") setIndex((index - 1 + count) % count);
  }

  return (
    <section
      className="hero2"
      tabIndex={0}
      onKeyDown={handleKey}
      style={{
        backgroundImage: `linear-gradient(0deg, var(--bg), transparent 40%), linear-gradient(90deg, var(--bg), rgba(10,10,12,0.25) 75%), url(${image(movie, "w1280")})`,
      }}
    >
      <div className="hero2-text">
        <div className="meta">
          <span className="badge">TRENDING NOW</span>
          <span>
            <b>★</b> {movie.vote_average.toFixed(1)}
          </span>
          <span>{movie.release_date?.slice(0, 4)}</span>
        </div>
        <h1>{movie.title}</h1>
        <div className="chips">
          {genres
            .filter((g) => movie.genre_ids.includes(g.id))
            .slice(0, 3)
            .map((g) => (
              <span key={g.id}>{g.name}</span>
            ))}
        </div>
        <p>{movie.overview}</p>
        <div className="actions">
          <Link to={`/movie/${movie.id}`} className="btn primary">
            View details
          </Link>
          <button
            type="button"
            className="btn"
            aria-pressed={saved}
            onClick={() => onToggle(movie)}
          >
            <HeartIcon filled={saved} /> Favorites
          </button>
        </div>
      </div>

      <div className="up-next">
        <small>UP NEXT</small>
        {next.map((i) => (
          <button
            type="button"
            key={movies[i].id}
            className={i === index ? "on" : ""}
            onClick={() => setIndex(i)}
          >
            <img src={image(movies[i], "w300")} alt="" />
            {movies[i].title}
            {i === index && timer}
          </button>
        ))}
      </div>

      <div className="dots">
        {movies.map((m, i) => (
          <button
            type="button"
            key={m.id}
            aria-label={m.title}
            aria-current={i === index}
            onClick={() => setIndex(i)}
          >
            {i === index && timer}
          </button>
        ))}
      </div>
    </section>
  );
}

export default Hero;
