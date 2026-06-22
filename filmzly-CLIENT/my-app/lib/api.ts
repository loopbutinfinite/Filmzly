import type {
  AuthResponse,
  CreateEntryInput,
  Entry,
  Movie,
  Stats,
  UpdateEntryInput,
  User,
  WatchStatus,
} from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:5216";

const TOKEN_KEY = "filmzly.token";

export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  set(token: string) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(TOKEN_KEY, token);
  },
  clear() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(TOKEN_KEY);
  },
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = tokenStore.get();
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(0, "Couldn't reach the server. Is the API running?");
  }

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  const data = text ? safeJson(text) : null;

  if (!res.ok) {
    const message =
      (data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : null) ?? defaultError(res.status);
    throw new ApiError(res.status, message);
  }

  return data as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function defaultError(status: number): string {
  if (status === 401) return "You need to sign in to do that.";
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "Not found.";
  if (status === 409) return "That already exists.";
  return "Something went wrong. Please try again.";
}

export const api = {
  register: (body: { username: string; email: string; password: string }) =>
    request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { usernameOrEmail: string; password: string }) =>
    request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  me: () => request<User>("/api/auth/me"),

  movies: (params?: { search?: string; sort?: string }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.sort) qs.set("sort", params.sort);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<Movie[]>(`/api/movies${suffix}`);
  },

  movie: (id: number) => request<Movie>(`/api/movies/${id}`),

  createMovie: (body: Partial<Movie> & { title: string }) =>
    request<Movie>("/api/movies", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  entries: (status?: WatchStatus) =>
    request<Entry[]>(`/api/entries${status ? `?status=${status}` : ""}`),

  entryByMovie: (movieId: number) =>
    request<Entry>(`/api/entries/by-movie/${movieId}`),

  createEntry: (body: CreateEntryInput) =>
    request<Entry>("/api/entries", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateEntry: (id: number, body: UpdateEntryInput) =>
    request<Entry>(`/api/entries/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteEntry: (id: number) =>
    request<void>(`/api/entries/${id}`, { method: "DELETE" }),

  stats: () => request<Stats>("/api/entries/stats"),
};
