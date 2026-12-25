import { useState, useEffect } from "react";

const API_KEY = import.meta.env.VITE_TMDB_KEY;
const MIN_DATE = "2012-01-01";

async function get(path) {
  const join = path.includes("?") ? "&" : "?";
  const res = await fetch(
    `https://api.themoviedb.org/3/${path}${join}api_key=${API_KEY}`,
  );
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

async function findRelated(movie) {
  const genres = movie.genres.map((g) => g.id);
  const animated = genres.includes(16);
  const anime = animated && movie.original_language === "ja";
  const hero = movie.keywords?.keywords.find((k) => k.name === "superhero");

  const params = new URLSearchParams({
    sort_by: "popularity.desc",
    "primary_release_date.gte": MIN_DATE,
    "vote_count.gte": "50",
    with_genres: animated ? "16" : genres.slice(0, 2).join(","),
  });
  if (anime) params.set("with_original_language", "ja");
  if (hero) params.set("with_keywords", hero.id);

  const [collection, recommended, discovered] = await Promise.all([
    movie.belongs_to_collection
      ? get(`collection/${movie.belongs_to_collection.id}`)
      : {},
    get(`movie/${movie.id}/recommendations`),
    get(`discover/movie?${params}`),
  ]);

  // recommendations must be recent and the same kind of movie
  const close = (recommended.results || []).filter(
    (m) =>
      m.release_date >= MIN_DATE &&
      !hero &&
      !animated &&
      m.genre_ids.includes(genres[0]),
  );

  const all = [
    ...(collection.parts || []),
    ...close,
    ...(discovered.results || []),
  ];
  const unique = new Map(all.map((m) => [m.id, m]));
  unique.delete(movie.id);
  return [...unique.values()].filter((m) => m.poster_path).slice(0, 20);
}

function useRelated(movie) {
  const [related, setRelated] = useState([]);

  useEffect(() => {
    if (!movie) return;
    let ignore = false;
    findRelated(movie)
      .then((list) => !ignore && setRelated(list))
      .catch(() => !ignore && setRelated(null));
    return () => {
      ignore = true;
    };
  }, [movie]);

  return related;
}

export default useRelated;
