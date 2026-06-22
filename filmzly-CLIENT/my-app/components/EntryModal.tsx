"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import {
  STATUS_ORDER,
  STATUS_LABELS,
  type Entry,
  type Movie,
  type WatchStatus,
} from "@/lib/types";
import { RatingPicker } from "./StarRating";

export function EntryModal({
  movie,
  existing,
  onClose,
  onSaved,
  onDeleted,
}: {
  movie: Movie;
  existing: Entry | null;
  onClose: () => void;
  onSaved: (entry: Entry) => void;
  onDeleted: () => void;
}) {
  const [status, setStatus] = useState<WatchStatus>(
    existing?.status ?? "PlanToWatch",
  );
  const [rating, setRating] = useState<number | null>(existing?.rating ?? null);
  const [review, setReview] = useState(existing?.review ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const body = {
        status,
        rating,
        review: review.trim() || null,
      };
      const saved = existing
        ? await api.updateEntry(existing.id, body)
        : await api.createEntry({ movieId: movie.id, ...body });
      onSaved(saved);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't save your entry.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!existing) return;
    setBusy(true);
    setError(null);
    try {
      await api.deleteEntry(existing.id);
      onDeleted();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't remove the entry.");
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
        aria-label={`Edit list entry for ${movie.title}`}
      >
        <p className="text-xs uppercase tracking-wider text-ash-dim">
          {existing ? "Editing entry" : "Add to your list"}
        </p>
        <h2 className="mt-1 text-xl font-semibold text-bone">{movie.title}</h2>

        <label className="mt-5 block text-sm font-medium text-ash">Status</label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {STATUS_ORDER.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`rounded-md border px-3 py-2 text-sm transition-colors ${
                status === s
                  ? "border-marquee bg-marquee/15 text-marquee"
                  : "border-velvet-2 text-ash hover:border-ash-dim hover:text-bone"
              }`}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        <label className="mt-5 block text-sm font-medium text-ash">Rating</label>
        <div className="mt-2">
          <RatingPicker value={rating} onChange={setRating} />
        </div>

        <label
          htmlFor="review"
          className="mt-5 block text-sm font-medium text-ash"
        >
          Review
        </label>
        <textarea
          id="review"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          rows={4}
          maxLength={4000}
          placeholder="What did you think?"
          className="mt-2 w-full resize-none rounded-md border border-velvet-2 bg-ink px-3 py-2 text-sm text-bone placeholder:text-ash-dim focus:border-marquee focus:outline-none"
        />

        {error && <p className="mt-3 text-sm text-oxblood-bright">{error}</p>}

        <div className="mt-6 flex items-center justify-between gap-3">
          {existing ? (
            <button
              onClick={remove}
              disabled={busy}
              className="text-sm text-oxblood-bright transition-colors hover:text-oxblood disabled:opacity-50"
            >
              Remove
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              disabled={busy}
              className="rounded-md px-4 py-2 text-sm text-ash transition-colors hover:text-bone disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={save}
              disabled={busy}
              className="rounded-md bg-marquee px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-marquee-soft disabled:opacity-50"
            >
              {busy ? "Saving…" : existing ? "Save changes" : "Add to list"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
