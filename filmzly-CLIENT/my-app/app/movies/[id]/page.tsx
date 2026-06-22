"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Entry, Movie } from "@/lib/types";
import { Poster } from "@/components/Poster";
import { RatingStars } from "@/components/StarRating";
import { StatusBadge } from "@/components/StatusBadge";
import { EntryModal } from "@/components/EntryModal";

export default function MovieDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [entry, setEntry] = useState<Entry | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (Number.isNaN(id)) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .movie(id)
      .then(setMovie)
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!user || Number.isNaN(id)) {
      setEntry(null);
      return;
    }
    api
      .entryByMovie(id)
      .then(setEntry)
      .catch(() => setEntry(null));
  }, [user, id]);

  async function refreshMovie() {
    try {
      setMovie(await api.movie(id));
    } catch (err) {
      console.error("Error loding movie," + err)
    }
  }

  if (loading || authLoading) {
    return <div className="py-24 text-center text-ash">Loading…</div>;
  }

  if (notFound || !movie) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="marquee-text text-2xl text-bone">Film not found</h1>
        <p className="mt-2 text-ash">
          That title isn&apos;t in the catalog.
        </p>
        <Link
          href="/movies"
          className="mt-6 inline-block rounded-md bg-marquee px-5 py-2.5 font-medium text-ink hover:bg-marquee-soft"
        >
          Back to browse
        </Link>
      </div>
    );
  }

  const runtime = movie.runtimeMinutes
    ? `${Math.floor(movie.runtimeMinutes / 60)}h ${movie.runtimeMinutes % 60}m`
    : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link
        href="/movies"
        className="text-sm text-ash transition-colors hover:text-bone"
      >
        ← Browse
      </Link>

      <div className="mt-6 flex flex-col gap-8 sm:flex-row">
        <div className="mx-auto w-48 shrink-0 sm:mx-0">
          <div className="aspect-[2/3] overflow-hidden rounded-xl border border-velvet-2 shadow-xl shadow-black/40">
            <Poster title={movie.title} posterUrl={movie.posterUrl} />
          </div>
        </div>

        <div className="flex-1">
          <h1 className="marquee-text text-3xl leading-tight text-bone sm:text-4xl">
            {movie.title}
          </h1>
          <p className="mt-2 font-mono text-sm text-ash-dim">
            {[movie.year, movie.director, movie.genre, runtime]
              .filter(Boolean)
              .join("  ·  ")}
          </p>

          <div className="mt-4 flex items-center gap-3">
            {movie.averageRating != null ? (
              <>
                <RatingStars value={movie.averageRating} size={20} />
                <span className="font-mono text-lg text-marquee">
                  {movie.averageRating.toFixed(1)}
                </span>
                <span className="text-sm text-ash-dim">
                  from {movie.ratingCount}{" "}
                  {movie.ratingCount === 1 ? "rating" : "ratings"}
                </span>
              </>
            ) : (
              <span className="text-sm text-ash-dim">Not yet rated</span>
            )}
          </div>

          {movie.overview && (
            <p className="mt-5 leading-relaxed text-ash">{movie.overview}</p>
          )}

          <div className="mt-7">
            {!user ? (
              <div className="rounded-lg border border-velvet-2 bg-velvet p-4">
                <p className="text-sm text-ash">
                  <Link href="/login" className="text-marquee hover:text-marquee-soft">
                    Sign in
                  </Link>{" "}
                  to add this to your list, rate it, and write a review.
                </p>
              </div>
            ) : entry ? (
              <YourEntry entry={entry} onEdit={() => setEditing(true)} />
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="rounded-md bg-marquee px-5 py-2.5 font-medium text-ink transition-colors hover:bg-marquee-soft"
              >
                + Add to your list
              </button>
            )}
          </div>
        </div>
      </div>

      {editing && (
        <EntryModal
          movie={movie}
          existing={entry}
          onClose={() => setEditing(false)}
          onSaved={(saved) => {
            setEntry(saved);
            setEditing(false);
            refreshMovie();
          }}
          onDeleted={() => {
            setEntry(null);
            setEditing(false);
            refreshMovie();
          }}
        />
      )}
    </div>
  );
}

function YourEntry({
  entry,
  onEdit,
}: {
  entry: Entry;
  onEdit: () => void;
}) {
  return (
    <div className="rounded-lg border border-velvet-2 bg-velvet p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs uppercase tracking-wider text-ash-dim">
          On your list
        </span>
        <button
          onClick={onEdit}
          className="text-sm text-marquee transition-colors hover:text-marquee-soft"
        >
          Edit
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4">
        <StatusBadge status={entry.status} />
        {entry.rating != null ? (
          <div className="flex items-center gap-2">
            <RatingStars value={entry.rating} size={16} />
            <span className="font-mono text-sm text-marquee">
              {entry.rating}/10
            </span>
          </div>
        ) : (
          <span className="text-sm text-ash-dim">Unrated</span>
        )}
      </div>

      {entry.review && (
        <p className="mt-3 whitespace-pre-wrap border-l-2 border-marquee/40 pl-3 text-sm leading-relaxed text-ash">
          {entry.review}
        </p>
      )}
    </div>
  );
}
