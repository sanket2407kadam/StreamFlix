"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiInfo, FiPlay } from "react-icons/fi";
import type { Movie } from "@/types";
import { movieApi, getErrorMessage } from "@/lib/api";
import { MovieShelf } from "@/components/MovieShelf";
import { PageFeedback } from "@/components/PageFeedback";

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [featured, setFeatured] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([movieApi.list(), movieApi.featured()])
      .then(([all, picks]) => {
        setMovies(all);
        setFeatured(picks[0] ?? all[0] ?? null);
      })
      .catch((reason: unknown) => setError(getErrorMessage(reason)))
      .finally(() => setLoading(false));
  }, []);

  if (loading || error || !movies.length) {
    return <main className="home-loading"><PageFeedback loading={loading} error={error} empty="Your screen is ready. New titles will appear here soon." /></main>;
  }
  const shelf = (title: string, predicate: (movie: Movie) => boolean) => <MovieShelf title={title} movies={movies.filter(predicate)} />;
  const hero = featured;

  return (
    <main>
      {hero && (
        <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, #0b0b0b 2%, rgba(11,11,11,.83) 28%, rgba(11,11,11,.2) 70%), linear-gradient(0deg,#141414 1%,transparent 42%), url("${hero.bannerUrl || hero.posterUrl}")` }}>
          <div className="hero-copy">
            <span className="eyebrow"><i /> STREAMFLIX ORIGINAL</span>
            <div className="hero-kicker">A story you won’t forget</div>
            <h1>{hero.title}</h1>
            <div className="hero-details"><span className="rating-badge">{hero.rating.toFixed(1)} <small>★</small></span><span>{hero.releaseYear}</span><span>{hero.genres.slice(0, 2).join(" · ")}</span><span className="quality-tag">4K UHD</span></div>
            <p>{hero.description}</p>
            <div className="hero-actions">
              <a className="button button-light" href={hero.trailerUrl} target="_blank" rel="noreferrer"><FiPlay fill="currentColor" /> Play trailer</a>
              <Link className="button button-glass" href={`/movie/${hero.id}`}><FiInfo /> More info</Link>
            </div>
          </div>
          <div className="hero-caption"><span>FEATURED</span><i /> {hero.contentType === "SERIES" ? "SERIES" : "FILM"} · {hero.language}</div>
        </section>
      )}
      <div className="home-content">
        {shelf("Trending now", (movie) => movie.rating >= 7.5)}
        {shelf("Popular movies", (movie) => movie.contentType === "MOVIE")}
        {shelf("Top rated", (movie) => movie.rating >= 8)}
        {shelf("Action & adventure", (movie) => movie.genres.some((genre) => /action|adventure/i.test(genre)))}
        {shelf("Comedy", (movie) => movie.genres.some((genre) => /comedy/i.test(genre)))}
        {shelf("Horror movies", (movie) => movie.genres.some((genre) => /horror/i.test(genre)))}
        {shelf("Series to get lost in", (movie) => movie.contentType === "SERIES")}
        {shelf("Recently added", (movie) => movie.releaseYear >= new Date().getFullYear() - 2)}
      </div>
    </main>
  );
}
