"use client";

import { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import type { Movie } from "@/types";
import { MovieCard } from "@/components/MovieCard";

export function MovieShelf({ title, movies }: { title: string; movies: Movie[] }) {
  const rowRef = useRef<HTMLDivElement>(null);
  if (!movies.length) return null;

  function scrollRow(direction: -1 | 1) {
    const row = rowRef.current;
    if (row) row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: "smooth" });
  }

  return (
    <section className="shelf">
      <div className="shelf-heading">
        <h2>{title}</h2>
        <div className="shelf-tools">
          <span className="shelf-discover">Explore collection <b>›</b></span>
          <button className="shelf-scroll-button" aria-label={`Scroll ${title} left`} onClick={() => scrollRow(-1)}><FiChevronLeft /></button>
          <button className="shelf-scroll-button" aria-label={`Scroll ${title} right`} onClick={() => scrollRow(1)}><FiChevronRight /></button>
        </div>
      </div>
      <div className="movie-row" ref={rowRef} aria-label={`${title} titles`}>
        {movies.map((movie) => <MovieCard movie={movie} key={movie.id} />)}
      </div>
    </section>
  );
}
