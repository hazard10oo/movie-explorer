import { useParams } from "react-router-dom";
import PagedMovies from "../components/PagedMovies";
import { upcomingPath } from "../utils";

function SeeAll() {
  const { type } = useParams();
  const lists = {
    today: ["Popular today", "trending/movie/day"],
    week: ["Trending this week", "trending/movie/week"],
    "top-rated": ["Top rated", "movie/top_rated"],
    "coming-soon": ["Coming soon", upcomingPath()],
  };
  const [title, path] = lists[type] || lists.week;

  return <PagedMovies title={title} path={path} />;
}

export default SeeAll;
