"use client";

import { useEffect, useState } from "react";
import type { Movie } from "@/types";
import { movieApi, getErrorMessage } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";
import { PageFeedback } from "@/components/PageFeedback";

export function CollectionView({ title, type }: { title: string; type?: string }) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [genres, setGenres] = useState<string[]>([]);
  const [filters, setFilters] = useState({ genre: "", language: "", year: "", sort: "yearDesc" });
  useEffect(() => {
    movieApi.genres().then(setGenres).catch((reason: unknown) => setError(getErrorMessage(reason)));
  }, []);
  useEffect(() => {
    const params = Object.fromEntries(
      Object.entries({ type, ...filters }).filter((entry): entry is [string, string] => Boolean(entry[1])),
    );
    movieApi.list(params)
      .then(setMovies)
      .catch((reason: unknown) => setError(getErrorMessage(reason)))
      .finally(() => setLoading(false));
  }, [type, filters]);
  function updateFilter(key: keyof typeof filters, value: string) {
    setLoading(true);
    setError("");
    setFilters((current) => ({ ...current, [key]: value }));
  }
  return (
    <main className="collection-page">
      <div className="collection-heading"><span className="eyebrow">STREAMFLIX COLLECTION</span><h1>{title}</h1><p>Hand-picked stories. Big-screen feeling. All in one place.</p></div>
      <div className="catalog-filters">
        <select aria-label="Filter by genre" value={filters.genre} onChange={(event) => updateFilter("genre", event.target.value)}><option value="">All genres</option>{genres.map((genre) => <option key={genre}>{genre}</option>)}</select>
        <input aria-label="Filter by language" placeholder="Language" value={filters.language} onChange={(event) => updateFilter("language", event.target.value)} />
        <input aria-label="Filter by release year" type="number" placeholder="Year" min="1888" max="2100" value={filters.year} onChange={(event) => updateFilter("year", event.target.value)} />
        <select aria-label="Sort titles" value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value)}><option value="yearDesc">Newest</option><option value="yearAsc">Oldest</option><option value="ratingDesc">Top rated</option><option value="ratingAsc">Lowest rated</option></select>
      </div>
      {loading || error || !movies.length ? <PageFeedback loading={loading} error={error} empty="No titles in this collection yet." /> : (
        <div className="movie-grid">{movies.map((movie) => <MovieCard movie={movie} key={movie.id} />)}</div>
      )}
    </main>
  );
}
