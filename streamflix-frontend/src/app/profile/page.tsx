"use client";

import { FormEvent, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/components/AuthProvider";
import { authApi, getErrorMessage } from "@/lib/api";

function ProfileContent() {
  const { user, setSession } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    try {
      const updated = await authApi.updateProfile(name, email);
      const token = localStorage.getItem("streamflix_token");
      if (token) setSession(token, updated);
      setMessage("Your profile has been updated.");
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setBusy(false); }
  }
  return (
    <main className="profile-page">
      <span className="eyebrow">YOUR ACCOUNT</span><h1>Profile settings</h1><p className="muted-copy">Manage how you appear across StreamFlix.</p>
      <form className="profile-panel" onSubmit={submit}>
        <div className="form-field"><label htmlFor="name">Display name</label><input id="name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} /></div>
        <div className="form-field"><label htmlFor="email">Email address</label><input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
        <div className="form-field"><label>Membership</label><input readOnly value={user?.roles.includes("ADMIN") ? "Administrator" : "StreamFlix member"} /></div>
        {message && <p className="success-message">{message}</p>}{error && <p className="form-error">{error}</p>}
        <button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
      </form>
    </main>
  );
}
export default function ProfilePage() { return <ProtectedRoute><ProfileContent /></ProtectedRoute>; }
