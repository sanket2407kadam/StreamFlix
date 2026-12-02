"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export function ProtectedRoute({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, loading, authError, retryProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading) return <div className="page-state">Checking your membership…</div>;
  if (!user && authError) return <div className="page-state error-state"><h2>We couldn’t verify your session</h2><p>{authError}</p><button className="button button-glass" onClick={retryProfile}>Try again</button></div>;
  if (!user) return <div className="page-state">Taking you to sign in…</div>;
  if (admin && !user.roles.includes("ADMIN")) {
    return (
      <div className="page-state">
        <h1>Admin access required</h1>
        <p>This area is only available to StreamFlix administrators.</p>
        <Link className="button button-primary" href="/">Back to home</Link>
      </div>
    );
  }
  return <>{children}</>;
}
