export type WatchStatus = "PlanToWatch" | "Watching" | "Completed" | "Dropped";

export const STATUS_ORDER: WatchStatus[] = [
  "Watching",
  "Completed",
  "PlanToWatch",
  "Dropped",
];

export const STATUS_LABELS: Record<WatchStatus, string> = {
  Watching: "Watching",
  Completed: "Completed",
  PlanToWatch: "Plan to Watch",
  Dropped: "Dropped",
};

export interface User {
  id: number;
  username: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: User;
}

export interface Movie {
  id: number;
  title: string;
  year: number | null;
  director: string | null;
  genre: string | null;
  runtimeMinutes: number | null;
  posterUrl: string | null;
  overview: string | null;
  averageRating: number | null;
  ratingCount: number;
  memberCount: number;
}

export interface Entry {
  id: number;
  status: WatchStatus;
  rating: number | null;
  review: string | null;
  createdAt: string;
  updatedAt: string;
  movie: Movie;
}

export interface Stats {
  total: number;
  planToWatch: number;
  watching: number;
  completed: number;
  dropped: number;
  meanRating: number | null;
  ratedCount: number;
}

export interface CreateEntryInput {
  movieId: number;
  status: WatchStatus;
  rating?: number | null;
  review?: string | null;
}

export interface UpdateEntryInput {
  status: WatchStatus;
  rating?: number | null;
  review?: string | null;
}
