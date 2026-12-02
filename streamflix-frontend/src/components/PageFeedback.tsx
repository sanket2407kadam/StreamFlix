export function PageFeedback({ loading, error, empty = "Nothing to show just yet." }: { loading: boolean; error: string; empty?: string }) {
  if (loading) return <div className="page-state">Finding your next favorite…</div>;
  if (error) return <div className="page-state error-state"><h2>We couldn’t load that right now</h2><p>{error}</p></div>;
  return <div className="page-state">{empty}</div>;
}
