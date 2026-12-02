import { Suspense } from "react";
import { SearchResults } from "@/components/SearchResults";

export default function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return <Suspense fallback={<div className="page-state">Loading search…</div>}><SearchRoute searchParams={searchParams} /></Suspense>;
}

async function SearchRoute({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  return <SearchResults initialQuery={q} key={q} />;
}
