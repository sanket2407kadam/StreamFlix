import { Suspense } from "react";
import { MovieDetail } from "@/components/MovieDetail";

export default async function MovieDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="page-state">Loading title…</div>}><MovieDetailRoute params={params} /></Suspense>;
}

async function MovieDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MovieDetail id={id} />;
}
