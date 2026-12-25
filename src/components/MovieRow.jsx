import { Children, useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";

function MovieRow({ title, extra, seeAll, children }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    setEdge({
      start: el.scrollLeft <= 1,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    });
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
    };
  }, [children, update]);

  function scroll(dir) {
    ref.current.scrollBy({
      left: dir * ref.current.clientWidth * 0.8,
      behavior: "smooth",
    });
  }

  return (
    <section className="row">
      <div className="row-head">
        <h2>{title}</h2>
        {extra}
        {seeAll && (
          <Link to={seeAll} className="see-all">
            See all ›
          </Link>
        )}
      </div>
      <div className={`row-body ${edge.end ? "at-end" : ""}`}>
        <div className="track" ref={ref} onScroll={update}>
          {Children.count(children) > 0
            ? children
            : Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="poster skeleton" />
              ))}
        </div>
        <button
          type="button"
          className="arrow left"
          aria-label="Scroll left"
          aria-disabled={edge.start}
          onClick={() => scroll(-1)}
        >
          ‹
        </button>
        <button
          type="button"
          className="arrow right"
          aria-label="Scroll right"
          aria-disabled={edge.end}
          onClick={() => scroll(1)}
        >
          ›
        </button>
      </div>
    </section>
  );
}

export default MovieRow;
