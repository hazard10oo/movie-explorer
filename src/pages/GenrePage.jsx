import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import PagedMovies from "../components/PagedMovies";

const API_KEY = import.meta.env.VITE_TMDB_KEY;

function GenrePage() {
  const { id } = useParams();
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}`)
      .then((res) => res.json())
      .then((data) => setGenres(data.genres || []))
      .catch(() => setGenres([]));
  }, []);

  const name = genres.find((g) => g.id === Number(id))?.name || "Movies";

  return (
    <PagedMovies
      title={name}
      path={`discover/movie?with_genres=${id}&sort_by=popularity.desc&vote_count.gte=100`}
    />
  );
}

export default GenrePage;
