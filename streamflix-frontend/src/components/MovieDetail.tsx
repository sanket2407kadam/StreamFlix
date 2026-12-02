"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiArrowLeft, FiCheck, FiPlus, FiPlay } from "react-icons/fi";
import { movieApi, getErrorMessage } from "@/lib/api";
import type { Movie } from "@/types";
import { PageFeedback } from "@/components/PageFeedback";
import { useAuth } from "@/components/AuthProvider";

export function MovieDetail({ id }: { id: string }) {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [saved, setSaved] = useState(false);
  const [playing, setPlaying] = useState(false);
  const { user } = useAuth();
  useEffect(() => {
    movieApi.get(id).then(setMovie).catch((reason: unknown) => setError(getErrorMessage(reason))).finally(() => setLoading(false));
  }, [id]);
  useEffect(() => {
    if (user) movieApi.watchlist().then((items) => setSaved(items.some((item) => item.id === Number(id))))
      .catch((reason: unknown) => setActionError(getErrorMessage(reason)));
  }, [id, user]);
  async function toggleWatchlist() {
    setActionError("");
    try {
      if (saved) await movieApi.removeFromWatchlist(Number(id));
      else await movieApi.addToWatchlist(Number(id));
      setSaved(!saved);
    } catch (reason) { setActionError(getErrorMessage(reason)); }
  }
  async function play() {
    setPlaying(true);
    if (user) {
      try { await movieApi.recordWatch(Number(id)); }
      catch (reason) { setActionError(getErrorMessage(reason, "Playback started, but viewing history could not be saved.")); }
    }
  }
  if (loading || error || !movie) return <PageFeedback loading={loading} error={error} empty="That title could not be found." />;
  return (
    <main className="detail-page">
      <section className="detail-hero" style={{ backgroundImage: `linear-gradient(90deg,#111 1%,rgba(17,17,17,.86) 38%,rgba(17,17,17,.1)),linear-gradient(0deg,#141414,transparent 58%),url("${movie.bannerUrl || movie.posterUrl}")` }}>
        <div className="detail-copy">
          <Link className="eyebrow" href="/"><FiArrowLeft /> BACK TO STREAMFLIX</Link>
          <h1>{movie.title}</h1>
          <div className="detail-facts"><span className="rating-badge">{movie.rating.toFixed(1)} ★</span><span>{movie.releaseYear}</span><span>{movie.durationMinutes} min</span><span>{movie.language}</span><span>{movie.genres.join(" · ")}</span></div>
          <p>{movie.description}</p>
          <div className="hero-actions"><button className="button button-light" onClick={play}><FiPlay fill="currentColor" /> Play</button><button className="button button-glass" onClick={toggleWatchlist}>{saved ? <FiCheck /> : <FiPlus />}{saved ? "In My List" : "My List"}</button><a className="button button-glass" href={movie.trailerUrl} target="_blank" rel="noreferrer">Watch trailer</a></div>
          {actionError && <p className="form-error" role="alert">{actionError}{!user && <Link href="/login"> Sign in to manage your list.</Link>}</p>}
        </div>
      </section>
      {playing && <div className="detail-extra"><video className="title-player" controls autoPlay src={movie.videoUrl}>Your browser does not support video playback.</video></div>}
      <div className="detail-extra"><p><b>About {movie.title}</b></p><p>{movie.description}</p><p><b>Genres:</b> {movie.genres.join(", ")} &nbsp; <b>Language:</b> {movie.language}</p></div>
    </main>
  );
}
