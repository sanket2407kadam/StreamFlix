"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Movie } from "@/types";
import { movieApi, getErrorMessage } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";
import { PageFeedback } from "@/components/PageFeedback";

export function SearchResults({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(Boolean(initialQuery));
  const [error, setError] = useState("");
  const router = useRouter();
  useEffect(() => {
    if (!initialQuery.trim()) return;
    movieApi.search(initialQuery).then(setMovies).catch((reason: unknown) => setError(getErrorMessage(reason))).finally(() => setLoading(false));
  }, [initialQuery]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }
  return (
    <main className="search-page">
      <span className="eyebrow">FIND YOUR NEXT FAVORITE</span><h1>Search StreamFlix</h1>
      <form className="search-form" onSubmit={submit}><input aria-label="Search titles, genre, language or year" placeholder="Title, genre, language or year" value={query} onChange={(event) => setQuery(event.target.value)} /><button className="button button-primary">Search</button></form>
      {initialQuery && <h2>Results for “{initialQuery}”</h2>}
      {loading || error || !movies.length ? <PageFeedback loading={loading} error={error} empty={initialQuery ? "No titles matched your search." : "Search by title, genre, language or year."} /> : <div className="movie-grid">{movies.map((movie) => <MovieCard movie={movie} key={movie.id} />)}</div>}
    </main>
  );
}
