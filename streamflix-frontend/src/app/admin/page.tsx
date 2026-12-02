"use client";

import { FormEvent, useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { movieApi, getErrorMessage } from "@/lib/api";
import type { Movie, MovieInput, User } from "@/types";

const blankMovie: MovieInput = {
  title: "", description: "", posterUrl: "", bannerUrl: "", releaseYear: new Date().getFullYear(),
  genres: [], durationMinutes: 100, rating: 7, trailerUrl: "", videoUrl: "", language: "English",
  featured: false, contentType: "MOVIE",
};

function AdminContent() {
  const [tab, setTab] = useState<"titles" | "users" | "genres">("titles");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [genreList, setGenreList] = useState<{ id: number; name: string }[]>([]);
  const [newGenre, setNewGenre] = useState("");
  const [form, setForm] = useState<MovieInput>(blankMovie);
  const [genreInput, setGenreInput] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadMovies() {
    try { setMovies(await movieApi.list()); } catch (reason) { setError(getErrorMessage(reason)); }
  }
  useEffect(() => {
    let active = true;
    movieApi.list()
      .then((items) => { if (active) setMovies(items); })
      .catch((reason: unknown) => { if (active) setError(getErrorMessage(reason)); });
    return () => { active = false; };
  }, []);
  async function loadUsers() {
    try { setUsers(await movieApi.users()); } catch (reason) { setError(getErrorMessage(reason)); }
  }
  async function loadGenres() {
    try { setGenreList(await movieApi.adminGenres()); } catch (reason) { setError(getErrorMessage(reason)); }
  }
  async function addGenre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    try { await movieApi.createGenre(newGenre); setNewGenre(""); await loadGenres(); setMessage("Genre created."); }
    catch (reason) { setError(getErrorMessage(reason)); }
  }
  async function removeGenre(id: number) {
    try { await movieApi.removeGenre(id); setGenreList((current) => current.filter((genre) => genre.id !== id)); setMessage("Genre deleted."); }
    catch (reason) { setError(getErrorMessage(reason)); }
  }
  function edit(movie: Movie) {
    setEditing(movie.id);
    setForm({ ...movie });
    setGenreInput(movie.genres.join(", "));
    setMessage("");
  }
  function reset() { setEditing(null); setForm(blankMovie); setGenreInput(""); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const payload = { ...form, genres: genreInput.split(",").map((genre) => genre.trim()).filter(Boolean) };
    try {
      if (!payload.genres.length) throw new Error("Add at least one genre.");
      if (editing) await movieApi.update(editing, payload); else await movieApi.create(payload);
      await loadMovies(); reset(); setMessage(editing ? "Title updated." : "Title added.");
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setBusy(false); }
  }
  async function remove(id: number) {
    if (!window.confirm("Delete this title? This cannot be undone.")) return;
    try { await movieApi.remove(id); setMovies((current) => current.filter((movie) => movie.id !== id)); setMessage("Title deleted."); }
    catch (reason) { setError(getErrorMessage(reason)); }
  }
  function update<K extends keyof MovieInput>(key: K, value: MovieInput[K]) { setForm((current) => ({ ...current, [key]: value })); }

  return (
    <main className="admin-page">
      <span className="eyebrow">STREAMFLIX STUDIO</span><h1>Admin dashboard</h1><p className="muted-copy">Manage your catalog and member accounts.</p>
      <div className="admin-tabs"><button className={tab === "titles" ? "active" : ""} onClick={() => { setTab("titles"); setError(""); }}>Catalog</button><button className={tab === "genres" ? "active" : ""} onClick={() => { setTab("genres"); setError(""); void loadGenres(); }}>Genres</button><button className={tab === "users" ? "active" : ""} onClick={() => { setTab("users"); setError(""); void loadUsers(); }}>Members</button></div>
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="success-message">{message}</p>}
      {tab === "titles" ? <>
        <section className="admin-panel"><h2>{editing ? "Update title" : "Add a title"}</h2><form className="admin-form" onSubmit={submit}>
          <div className="form-field"><label>Title</label><input required value={form.title} onChange={(event) => update("title", event.target.value)} /></div>
          <div className="form-field"><label>Type</label><select value={form.contentType} onChange={(event) => update("contentType", event.target.value as MovieInput["contentType"])}><option value="MOVIE">Movie</option><option value="SERIES">Series</option></select></div>
          <div className="form-field wide"><label>Description</label><textarea rows={3} required value={form.description} onChange={(event) => update("description", event.target.value)} /></div>
          <div className="form-field"><label>Poster URL</label><input type="url" required value={form.posterUrl} onChange={(event) => update("posterUrl", event.target.value)} /></div>
          <div className="form-field"><label>Banner URL</label><input type="url" required value={form.bannerUrl} onChange={(event) => update("bannerUrl", event.target.value)} /></div>
          <div className="form-field"><label>Genres (comma-separated)</label><input required value={genreInput} onChange={(event) => setGenreInput(event.target.value)} /></div>
          <div className="form-field"><label>Language</label><input required value={form.language} onChange={(event) => update("language", event.target.value)} /></div>
          <div className="form-field"><label>Release year</label><input type="number" min="1888" max="2100" required value={form.releaseYear} onChange={(event) => update("releaseYear", Number(event.target.value))} /></div>
          <div className="form-field"><label>Duration (minutes)</label><input type="number" min="1" required value={form.durationMinutes} onChange={(event) => update("durationMinutes", Number(event.target.value))} /></div>
          <div className="form-field"><label>Rating (0–10)</label><input type="number" min="0" max="10" step=".1" required value={form.rating} onChange={(event) => update("rating", Number(event.target.value))} /></div>
          <div className="form-field"><label>Trailer URL</label><input type="url" required value={form.trailerUrl} onChange={(event) => update("trailerUrl", event.target.value)} /></div>
          <div className="form-field"><label>Video URL</label><input type="url" required value={form.videoUrl} onChange={(event) => update("videoUrl", event.target.value)} /></div>
          <div className="form-field"><label><input type="checkbox" checked={form.featured} onChange={(event) => update("featured", event.target.checked)} /> Featured title</label></div>
          <button className="button button-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add title"}</button>
          {editing && <button type="button" className="button button-glass" onClick={reset}>Cancel edit</button>}
        </form></section>
        <section className="admin-panel"><h2>Catalog · {movies.length} titles</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Type</th><th>Year</th><th>Rating</th><th>Actions</th></tr></thead><tbody>{movies.map((movie) => <tr key={movie.id}><td>{movie.title}</td><td>{movie.contentType}</td><td>{movie.releaseYear}</td><td>{movie.rating}</td><td><button className="table-button" onClick={() => edit(movie)}>Edit</button> · <button className="table-button" onClick={() => remove(movie.id)}>Delete</button></td></tr>)}</tbody></table></div></section>
      </> : tab === "users" ? <section className="admin-panel"><h2>Members · {users.length}</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Roles</th></tr></thead><tbody>{users.map((member) => <tr key={member.id}><td>{member.name}</td><td>{member.email}</td><td>{member.roles.join(", ")}</td></tr>)}</tbody></table></div></section> : <section className="admin-panel"><h2>Manage genres</h2><form className="search-form" onSubmit={addGenre}><input aria-label="New genre" required maxLength={60} value={newGenre} onChange={(event) => setNewGenre(event.target.value)} placeholder="Add a genre" /><button className="button button-primary">Create</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Genre</th><th>Action</th></tr></thead><tbody>{genreList.map((genre) => <tr key={genre.id}><td>{genre.name}</td><td><button className="table-button" onClick={() => removeGenre(genre.id)}>Delete</button></td></tr>)}</tbody></table></div></section>}
    </main>
  );
}
export default function AdminPage() { return <ProtectedRoute admin><AdminContent /></ProtectedRoute>; }
