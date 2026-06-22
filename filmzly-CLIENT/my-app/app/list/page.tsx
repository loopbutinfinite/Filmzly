"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  STATUS_LABELS,
  STATUS_ORDER,
  type Entry,
  type WatchStatus,
} from "@/lib/types";
import { Poster } from "@/components/Poster";
import { RatingStars } from "@/components/StarRating";
import { StatusBadge } from "@/components/StatusBadge";
import { EntryModal } from "@/components/EntryModal";

type Tab = WatchStatus | "All";

export default function ListPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("All");
  const [editing, setEditing] = useState<Entry | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    api
      .entries()
      .then(setEntries)
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [user]);

  const counts = useMemo(() => {
    const c: Record<Tab, number> = {
      All: entries.length,
      Watching: 0,
      Completed: 0,
      PlanToWatch: 0,
      Dropped: 0,
    };
    for (const e of entries) c[e.status]++;
    return c;
  }, [entries]);

  const visible = useMemo(
    () => (tab === "All" ? entries : entries.filter((e) => e.status === tab)),
    [entries, tab],
  );

  if (authLoading || !user) {
    return <div className="py-24 text-center text-ash">Loading…</div>;
  }

  const tabs: Tab[] = ["All", ...STATUS_ORDER];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="bulb-row mb-2 h-3 w-24 opacity-60" aria-hidden />
      <h1 className="marquee-text text-3xl text-bone">My list</h1>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 border-b border-velvet-2 pb-px">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-t-md px-3.5 py-2 text-sm transition-colors ${
              tab === t
                ? "border-b-2 border-marquee text-marquee"
                : "border-b-2 border-transparent text-ash hover:text-bone"
            }`}
          >
            {t === "All" ? "All" : STATUS_LABELS[t]}
            <span className="ml-1.5 font-mono text-xs text-ash-dim">
              {counts[t]}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <p className="text-ash-dim">Loading your list…</p>
        ) : visible.length === 0 ? (
          <div className="rounded-lg border border-dashed border-velvet-2 px-5 py-12 text-center">
            <p className="text-ash">
              {entries.length === 0
                ? "Your list is empty."
                : `Nothing in ${tab === "All" ? "this list" : STATUS_LABELS[tab as WatchStatus]} yet.`}
            </p>
            <Link
              href="/movies"
              className="mt-4 inline-block rounded-md bg-marquee px-5 py-2.5 text-sm font-medium text-ink hover:bg-marquee-soft"
            >
              Find films to add
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-velvet-2 overflow-hidden rounded-lg border border-velvet-2">
            {visible.map((e) => (
              <li
                key={e.id}
                className="flex items-center gap-4 bg-velvet px-3 py-3 transition-colors hover:bg-velvet-2"
              >
                <Link
                  href={`/movies/${e.movie.id}`}
                  className="h-16 w-11 shrink-0 overflow-hidden rounded border border-velvet-2"
                >
                  <Poster title={e.movie.title} posterUrl={e.movie.posterUrl} />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/movies/${e.movie.id}`}
                    className="line-clamp-1 font-medium text-bone hover:text-marquee-soft"
                  >
                    {e.movie.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-ash-dim">
                    {e.movie.year ?? "—"}
                    {e.movie.genre ? ` · ${e.movie.genre}` : ""}
                  </p>
                  {e.review && (
                    <p className="mt-1 line-clamp-1 text-xs text-ash">
                      “{e.review}”
                    </p>
                  )}
                </div>

                <div className="hidden sm:block">
                  <StatusBadge status={e.status} />
                </div>

                <div className="w-24 text-right">
                  {e.rating != null ? (
                    <div className="flex flex-col items-end gap-0.5">
                      <RatingStars value={e.rating} size={13} />
                      <span className="font-mono text-xs text-marquee">
                        {e.rating}/10
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-ash-dim">Unrated</span>
                  )}
                </div>

                <button
                  onClick={() => setEditing(e)}
                  className="shrink-0 rounded-md border border-velvet-2 px-2.5 py-1.5 text-xs text-ash transition-colors hover:border-marquee/40 hover:text-bone"
                >
                  Edit
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {editing && (
        <EntryModal
          movie={editing.movie}
          existing={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setEntries((prev) =>
              prev.map((x) => (x.id === saved.id ? saved : x)),
            );
            setEditing(null);
          }}
          onDeleted={() => {
            setEntries((prev) => prev.filter((x) => x.id !== editing.id));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
