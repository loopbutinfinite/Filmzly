"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Movie } from "@/lib/types";
import { MovieCard } from "@/components/MovieCard";
import { AddMovieModal } from "@/components/AddMovieModal";

const SORTS = [
  { key: "title", label: "A–Z" },
  { key: "rating", label: "Top rated" },
  { key: "popular", label: "Most logged" },
  { key: "year", label: "Newest" },
];

export default function MoviesPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("title");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Debounced search + sort.
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .movies({ search: search.trim() || undefined, sort })
        .then(setMovies)
        .catch(() => setMovies([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [search, sort]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="bulb-row mb-2 h-3 w-24 opacity-60" aria-hidden />
          <h1 className="marquee-text text-3xl text-bone">Browse the catalog</h1>
        </div>
        {user && (
          <button
            onClick={() => setAdding(true)}
            className="rounded-md border border-velvet-2 px-4 py-2 text-sm text-bone transition-colors hover:border-marquee/40"
          >
            + Add a film
          </button>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, director, or genre…"
          className="w-full rounded-md border border-velvet-2 bg-velvet px-4 py-2.5 text-bone placeholder:text-ash-dim focus:border-marquee focus:outline-none sm:max-w-md"
        />
        <div className="flex flex-wrap gap-2">
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                sort === s.key
                  ? "bg-marquee/15 text-marquee"
                  : "text-ash hover:text-bone"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <p className="text-ash-dim">Loading films…</p>
        ) : movies.length === 0 ? (
          <p className="text-ash">
            No films match “{search}”.{" "}
            {user && "Try adding it to the catalog."}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((m) => (
              <MovieCard key={m.id} movie={m} />
            ))}
          </div>
        )}
      </div>

      {adding && (
        <AddMovieModal
          onClose={() => setAdding(false)}
          onCreated={(m) => {
            setAdding(false);
            setMovies((prev) => [m, ...prev]);
          }}
        />
      )}
    </div>
  );
}
