export type User = {
  id: number;
  name: string;
  email: string;
  roles: string[];
};

export type Movie = {
  id: number;
  title: string;
  description: string;
  posterUrl: string;
  bannerUrl: string;
  releaseYear: number;
  genres: string[];
  durationMinutes: number;
  rating: number;
  trailerUrl: string;
  videoUrl: string;
  language: string;
  featured: boolean;
  contentType: "MOVIE" | "SERIES";
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type MovieInput = Omit<Movie, "id">;
