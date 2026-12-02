import type { AuthResponse, Movie, MovieInput, User } from "@/types";
import { demoMovies } from "@/lib/demo-data";

const storageKeys = {
  movies: "streamflix_movies",
  users: "streamflix_users",
  user: "streamflix_user",
  token: "streamflix_token",
  genres: "streamflix_genres",
};

type DemoGenre = { id: number; name: string };

function readStorage<T>(key: string, fallback: T): T {
  const value = localStorage.getItem(key);
  return value === null ? fallback : JSON.parse(value) as T;
}

function writeStorage<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getMovies(): Movie[] {
  const stored = localStorage.getItem(storageKeys.movies);
  if (stored === null) {
    writeStorage(storageKeys.movies, demoMovies);
    return [...demoMovies];
  }
  return JSON.parse(stored) as Movie[];
}

function saveMovies(movies: Movie[]) {
  writeStorage(storageKeys.movies, movies);
}

function getUsers(): User[] {
  return readStorage<User[]>(storageKeys.users, []);
}

function getCurrentUser(): User {
  const user = readStorage<User | null>(storageKeys.user, null);
  if (!user || !localStorage.getItem(storageKeys.token)) throw new Error("Please sign in to continue.");
  return user;
}

function createUser(name: string, email: string): User {
  const users = getUsers();
  if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("An account with this email already exists.");
  }
  const user: User = {
    id: users.reduce((max, existing) => Math.max(max, existing.id), 0) + 1,
    name,
    email,
    roles: email.toLowerCase() === "admin@streamflix.demo" ? ["USER", "ADMIN"] : ["USER"],
  };
  writeStorage(storageKeys.users, [...users, user]);
  return user;
}

function getGenres(): string[] {
  return [...new Set([...getMovies().flatMap((movie) => movie.genres), ...getStoredGenres().map((genre) => genre.name)])].sort();
}

function getStoredGenres(): DemoGenre[] {
  return readStorage<DemoGenre[]>(storageKeys.genres, []);
}

function getWatchlistKey(userId: number) {
  return `streamflix_watchlist_${userId}`;
}

function getWatchlist(): number[] {
  return readStorage<number[]>(getWatchlistKey(getCurrentUser().id), []);
}

function sortMovies(movies: Movie[], sort?: string): Movie[] {
  if (!sort) return movies;
  const sorted = [...movies];
  if (sort === "yearAsc") sorted.sort((a, b) => a.releaseYear - b.releaseYear);
  else if (sort === "yearDesc") sorted.sort((a, b) => b.releaseYear - a.releaseYear);
  else if (sort === "ratingAsc") sorted.sort((a, b) => a.rating - b.rating);
  else if (sort === "ratingDesc") sorted.sort((a, b) => b.rating - a.rating);
  return sorted;
}

export const authApi = {
  login: async (email: string): Promise<AuthResponse> => {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = getUsers().find((user) => user.email.toLowerCase() === normalizedEmail);
    const name = normalizedEmail.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
    const user = existing ?? createUser(name || "StreamFlix member", normalizedEmail);
    return { token: `demo-${user.id}`, user };
  },
  register: async (name: string, email: string): Promise<AuthResponse> => {
    const user = createUser(name.trim(), email.trim().toLowerCase());
    return { token: `demo-${user.id}`, user };
  },
  profile: async () => getCurrentUser(),
  updateProfile: async (name: string, email: string) => {
    const current = getCurrentUser();
    const normalizedEmail = email.trim().toLowerCase();
    const users = getUsers();
    if (users.some((user) => user.id !== current.id && user.email.toLowerCase() === normalizedEmail)) {
      throw new Error("An account with this email already exists.");
    }
    const updated = { ...current, name: name.trim(), email: normalizedEmail };
    writeStorage(storageKeys.users, users.map((user) => user.id === current.id ? updated : user));
    writeStorage(storageKeys.user, updated);
    return updated;
  },
};

export const movieApi = {
  list: async (params?: Record<string, string>) => {
    const movies = getMovies().filter((movie) =>
      (!params?.type || movie.contentType === params.type)
      && (!params?.genre || movie.genres.includes(params.genre))
      && (!params?.language || movie.language.toLowerCase().includes(params.language.toLowerCase()))
      && (!params?.year || movie.releaseYear === Number(params.year)),
    );
    return sortMovies(movies, params?.sort);
  },
  featured: async () => getMovies().filter((movie) => movie.featured),
  get: async (id: string) => {
    const movie = getMovies().find((item) => item.id === Number(id));
    if (!movie) throw new Error("That title could not be found.");
    return movie;
  },
  search: async (query: string) => {
    const normalizedQuery = query.trim().toLowerCase();
    return getMovies().filter((movie) =>
      [movie.title, movie.description, movie.language, movie.releaseYear.toString(), ...movie.genres]
        .some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  },
  genres: async () => getGenres(),
  watchlist: async () => {
    const ids = new Set(getWatchlist());
    return getMovies().filter((movie) => ids.has(movie.id));
  },
  addToWatchlist: async (id: number) => {
    const ids = getWatchlist();
    if (!ids.includes(id)) writeStorage(getWatchlistKey(getCurrentUser().id), [...ids, id]);
  },
  removeFromWatchlist: async (id: number) => {
    const userId = getCurrentUser().id;
    writeStorage(getWatchlistKey(userId), getWatchlist().filter((movieId) => movieId !== id));
  },
  recordWatch: async (id: number) => {
    const userId = getCurrentUser().id;
    const key = `streamflix_history_${userId}`;
    writeStorage(key, [...readStorage<number[]>(key, []), id]);
  },
  create: async (input: MovieInput) => {
    getCurrentUser();
    const movies = getMovies();
    const movie = { ...input, id: movies.reduce((max, item) => Math.max(max, item.id), 0) + 1 };
    saveMovies([...movies, movie]);
    return movie;
  },
  update: async (id: number, input: MovieInput) => {
    getCurrentUser();
    const movies = getMovies();
    const existing = movies.find((movie) => movie.id === id);
    if (!existing) throw new Error("That title could not be found.");
    const updated = movies.map((movie) => movie.id === id ? { ...input, id } : movie);
    saveMovies(updated);
    return { ...existing, ...input, id };
  },
  remove: async (id: number) => {
    getCurrentUser();
    saveMovies(getMovies().filter((movie) => movie.id !== id));
  },
  users: async () => {
    getCurrentUser();
    return getUsers();
  },
  adminGenres: async () => {
    getCurrentUser();
    const stored = getStoredGenres();
    const existingNames = new Set(stored.map((genre) => genre.name));
    const additions = getGenres().filter((name) => !existingNames.has(name)).map((name, index) => ({
      id: stored.reduce((max, genre) => Math.max(max, genre.id), 0) + index + 1,
      name,
    }));
    return [...stored, ...additions];
  },
  createGenre: async (name: string) => {
    getCurrentUser();
    const genres = getStoredGenres();
    if (getGenres().some((genre) => genre.toLowerCase() === name.trim().toLowerCase())) {
      throw new Error("This genre already exists.");
    }
    const existingGenres = await movieApi.adminGenres();
    const genre = { id: existingGenres.reduce((max, item) => Math.max(max, item.id), 0) + 1, name: name.trim() };
    writeStorage(storageKeys.genres, [...genres, genre]);
    return genre;
  },
  removeGenre: async (id: number) => {
    getCurrentUser();
    const genre = (await movieApi.adminGenres()).find((item) => item.id === id);
    if (!genre) throw new Error("That genre could not be found.");
    writeStorage(storageKeys.genres, getStoredGenres().filter((item) => item.id !== id));
    saveMovies(getMovies().map((movie) => ({ ...movie, genres: movie.genres.filter((name) => name !== genre.name) })));
  },
};

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  return error instanceof Error ? error.message : fallback;
}
