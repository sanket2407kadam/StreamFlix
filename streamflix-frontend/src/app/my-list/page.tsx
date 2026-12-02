"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiX } from "react-icons/fi";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageFeedback } from "@/components/PageFeedback";
import { movieApi, getErrorMessage } from "@/lib/api";
import type { Movie } from "@/types";
import { MovieCard } from "@/components/MovieCard";

function MyListContent() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    movieApi.watchlist().then(setMovies).catch((reason: unknown) => setError(getErrorMessage(reason))).finally(() => setLoading(false));
  }, []);
  async function remove(id: number) {
    try { await movieApi.removeFromWatchlist(id); setMovies((current) => current.filter((movie) => movie.id !== id)); }
    catch (reason) { setError(getErrorMessage(reason, "Could not remove this title.")); }
  }
  return (
    <main className="collection-page">
      <div className="collection-heading"><span className="eyebrow">SAVED FOR LATER</span><h1>My List</h1><p>Your personal queue for what to watch next.</p></div>
      {loading || error || !movies.length ? <PageFeedback loading={loading} error={error} empty="Your list is waiting for its first story." /> : (
        <div className="movie-grid">{movies.map((movie) => <div key={movie.id}><MovieCard movie={movie} /><div className="watchlist-actions"><button className="table-button" onClick={() => remove(movie.id)}><FiX /> Remove</button></div></div>)}</div>
      )}
      {!loading && !error && !movies.length && <div className="empty-state"><Link className="button button-primary" href="/movies">Browse movies</Link></div>}
    </main>
  );
}
export default function MyListPage() { return <ProtectedRoute><MyListContent /></ProtectedRoute>; }
