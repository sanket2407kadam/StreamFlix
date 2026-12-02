"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi, getErrorMessage } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { setSession } = useAuth();
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const session = await authApi.register(name, email);
      setSession(session.token, session.user);
      router.replace("/");
    } catch (reason) {
      setError(getErrorMessage(reason, "We couldn’t create your account."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">START YOUR STORY</span><h1>Create account</h1><p>One account. A whole world of stories.</p>
        <div className="form-field"><label htmlFor="name">Your name</label><input id="name" autoComplete="name" minLength={2} maxLength={80} required value={name} onChange={(event) => setName(event.target.value)} /></div>
        <div className="form-field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
        <div className="form-field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
        <p className="auth-switch">Already a member? <Link href="/login">Sign in</Link></p>
        <p className="auth-note">By continuing, you agree to our Terms of Use and Privacy Policy.</p>
      </form>
    </main>
  );
}
