"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FiBell, FiChevronDown, FiSearch, FiUser } from "react-icons/fi";
import { useAuth } from "@/components/AuthProvider";

const navigation = [
  ["Home", "/"],
  ["TV Shows", "/tv-shows"],
  ["Movies", "/movies"],
  ["My List", "/my-list"],
];

export function Header() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (value) router.push(`/search?q=${encodeURIComponent(value)}`);
  }

  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label="StreamFlix home">STREAM<span>FLIX</span></Link>
      <nav className="main-nav" aria-label="Main navigation">
        {navigation.map(([label, href]) => (
          <Link className={pathname === href ? "active" : ""} href={href} key={href}>{label}</Link>
        ))}
      </nav>
      <div className="nav-actions">
        {searchOpen && (
          <form className="nav-search" onSubmit={submitSearch}>
            <FiSearch aria-hidden="true" />
            <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Titles, genres, language" aria-label="Search StreamFlix" />
          </form>
        )}
        <button className="icon-button" aria-label="Open search" onClick={() => setSearchOpen(!searchOpen)}><FiSearch /></button>
        <button className="icon-button notification-button" aria-label="Notifications"><FiBell /><i /></button>
        {user ? (
          <div className="profile-menu">
            <button className="profile-trigger" aria-label="Open profile menu"><span className="avatar"><FiUser /></span><FiChevronDown /></button>
            <div className="profile-dropdown">
              <Link href="/profile">Manage profile</Link>
              {user.roles.includes("ADMIN") && <Link href="/admin">Admin dashboard</Link>}
              <button onClick={() => { logout(); router.push("/"); }}>Sign out</button>
            </div>
          </div>
        ) : <Link className="button button-primary sign-in-link" href="/login">Sign in</Link>}
      </div>
    </header>
  );
}
