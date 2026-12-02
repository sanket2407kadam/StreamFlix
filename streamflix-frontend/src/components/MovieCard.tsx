import Link from "next/link";
import { FiPlay, FiPlus } from "react-icons/fi";
import type { Movie } from "@/types";

export function MovieCard({ movie }: { movie: Movie }) {
  return (
    <article className="movie-card">
      <Link className="movie-poster" href={`/movie/${movie.id}`} style={{ backgroundImage: `url("${movie.posterUrl}")` }}>
        <span className="poster-fallback">{movie.title}</span>
        <span className="card-overlay">
          <span className="card-play"><FiPlay fill="currentColor" /></span>
          <strong>{movie.title}</strong>
          <span className="card-meta"><span className="match-score">{Math.round(movie.rating * 10)}% Match</span> {movie.releaseYear} · {movie.durationMinutes}m</span>
          <span className="card-genres">{movie.genres.join(" · ")}</span>
          <span className="card-add"><FiPlus /> Details</span>
        </span>
      </Link>
    </article>
  );
}
