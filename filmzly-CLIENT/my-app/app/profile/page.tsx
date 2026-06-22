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
  type Stats,
  type WatchStatus,
} from "@/lib/types";
import { RatingStars } from "@/components/StarRating";
import { StatusBadge } from "@/components/StatusBadge";

const BAR_COLORS: Record<WatchStatus, string> = {
  Watching: "bg-marquee",
  Completed: "bg-emerald-400",
  PlanToWatch: "bg-sky-400",
  Dropped: "bg-oxblood-bright",
};

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<Stats | null>(null);
  const [reviews, setReviews] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    Promise.all([api.stats(), api.entries()])
      .then(([s, entries]) => {
        setStats(s);
        setReviews(
          entries
            .filter((e) => e.review && e.review.trim().length > 0)
            .slice(0, 8),
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const statusCounts = useMemo(() => {
    if (!stats) return [] as { status: WatchStatus; count: number }[];
    const map: Record<WatchStatus, number> = {
      Watching: stats.watching,
      Completed: stats.completed,
      PlanToWatch: stats.planToWatch,
      Dropped: stats.dropped,
    };
    return STATUS_ORDER.map((status) => ({ status, count: map[status] }));
  }, [stats]);

  if (authLoading || !user || loading) {
    return <div className="py-24 text-center text-ash">Loading…</div>;
  }

  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
  });
  const max = Math.max(1, ...statusCounts.map((s) => s.count));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-marquee/40 bg-velvet">
          <span className="marquee-text text-2xl text-marquee">
            {user.username.slice(0, 2).toUpperCase()}
          </span>
        </div>
        <div>
          <h1 className="marquee-text text-3xl text-bone">{user.username}</h1>
          <p className="text-sm text-ash-dim">Keeping lists since {memberSince}</p>
        </div>
      </div>

      {/* Stat tiles */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Films logged" value={stats?.total ?? 0} />
        <Stat label="Completed" value={stats?.completed ?? 0} />
        <Stat
          label="Mean rating"
          value={stats?.meanRating != null ? stats.meanRating.toFixed(2) : "—"}
          accent
        />
        <Stat label="Reviews" value={reviews.length} />
      </div>

      {/* Status breakdown */}
      <section className="mt-10">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="marquee-text text-lg text-bone">Breakdown</h2>
          <div className="bulb-row h-3 flex-1 opacity-40" aria-hidden />
        </div>
        <div className="space-y-3 rounded-lg border border-velvet-2 bg-velvet p-4">
          {statusCounts.map(({ status, count }) => (
            <div key={status} className="flex items-center gap-3">
              <span className="w-28 shrink-0 text-sm text-ash">
                {STATUS_LABELS[status]}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink">
                <div
                  className={`h-full rounded-full ${BAR_COLORS[status]}`}
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </div>
              <span className="w-8 shrink-0 text-right font-mono text-sm text-ash-dim">
                {count}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Recent reviews */}
      <section className="mt-10">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="marquee-text text-lg text-bone">Recent reviews</h2>
          <div className="bulb-row h-3 flex-1 opacity-40" aria-hidden />
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-lg border border-dashed border-velvet-2 px-5 py-10 text-center text-ash">
            You haven&apos;t written any reviews yet.{" "}
            <Link href="/movies" className="text-marquee hover:text-marquee-soft">
              Log a film
            </Link>{" "}
            to start.
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((e) => (
              <article
                key={e.id}
                className="rounded-lg border border-velvet-2 bg-velvet p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/movies/${e.movie.id}`}
                    className="font-medium text-bone hover:text-marquee-soft"
                  >
                    {e.movie.title}{" "}
                    <span className="text-ash-dim">
                      {e.movie.year ? `(${e.movie.year})` : ""}
                    </span>
                  </Link>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={e.status} />
                    {e.rating != null && (
                      <span className="flex items-center gap-1">
                        <RatingStars value={e.rating} size={13} />
                        <span className="font-mono text-xs text-marquee">
                          {e.rating}/10
                        </span>
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap border-l-2 border-marquee/40 pl-3 text-sm leading-relaxed text-ash">
                  {e.review}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number | string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-lg border border-velvet-2 bg-velvet p-4 text-center">
      <div
        className={`font-mono text-2xl ${accent ? "text-marquee" : "text-bone"}`}
      >
        {value}
      </div>
      <div className="mt-1 text-xs text-ash-dim">{label}</div>
    </div>
  );
}
