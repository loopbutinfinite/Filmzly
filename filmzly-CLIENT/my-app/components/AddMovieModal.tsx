"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Movie } from "@/lib/types";

export function AddMovieModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (movie: Movie) => void;
}) {
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [director, setDirector] = useState("");
  const [genre, setGenre] = useState("");
  const [runtime, setRuntime] = useState("");
  const [overview, setOverview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function create() {
    if (title.trim().length === 0) {
      setError("A title is required.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const movie = await api.createMovie({
        title: title.trim(),
        year: year ? Number(year) : null,
        director: director.trim() || null,
        genre: genre.trim() || null,
        runtimeMinutes: runtime ? Number(runtime) : null,
        overview: overview.trim() || null,
      });
      onCreated(movie);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't add the film.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-velvet-2 bg-velvet p-6 shadow-2xl shadow-black/60"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Add a film to the catalog"
      >
        <h2 className="marquee-text text-xl text-bone">Add a film</h2>
        <p className="mt-1 text-sm text-ash">
          Missing a title? Add it to the shared catalog.
        </p>

        <div className="mt-5 space-y-3">
          <Input label="Title" value={title} onChange={setTitle} autoFocus />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Year" value={year} onChange={setYear} type="number" />
            <Input
              label="Runtime (min)"
              value={runtime}
              onChange={setRuntime}
              type="number"
            />
          </div>
          <Input label="Director" value={director} onChange={setDirector} />
          <Input label="Genre" value={genre} onChange={setGenre} />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ash">
              Overview
            </span>
            <textarea
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-md border border-velvet-2 bg-ink px-3 py-2 text-sm text-bone placeholder:text-ash-dim focus:border-marquee focus:outline-none"
            />
          </label>
        </div>

        {error && <p className="mt-3 text-sm text-oxblood-bright">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={busy}
            className="rounded-md px-4 py-2 text-sm text-ash transition-colors hover:text-bone disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={create}
            disabled={busy}
            className="rounded-md bg-marquee px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-marquee-soft disabled:opacity-50"
          >
            {busy ? "Adding…" : "Add film"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ash">{label}</span>
      <input
        type={type}
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-velvet-2 bg-ink px-3 py-2 text-sm text-bone placeholder:text-ash-dim focus:border-marquee focus:outline-none"
      />
    </label>
  );
}
