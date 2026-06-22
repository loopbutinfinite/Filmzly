"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Entry, Movie } from "@/lib/types";
import { MovieCard } from "@/components/MovieCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Poster } from "@/components/Poster";

export default function HomePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="py-24 text-center text-ash">Loading…</div>;
  }

  return user ? <Dashboard /> : <Landing />;
}

function Landing() {
  const [popular, setPopular] = useState<Movie[]>([]);

  useEffect(() => {
    api.movies({ sort: "popular" }).then((m) => setPopular(m.slice(0, 6))).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="py-20 text-center sm:py-28">
        <div className="bulb-row mx-auto mb-8 h-3.5 w-48 opacity-70" aria-hidden />
        <h1 className="marquee-text text-5xl leading-[0.95] text-bone sm:text-7xl">
          Filmzly
          <br />
          <span className="text-marquee">Every Movie Remembered</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-ash">
          Filmzly is your personal box office. Log what you watch, rate it out of
          ten, leave a review, and keep running lists of what&apos;s next.
        </p>
        <div className="mt-9 flex items-center justify-center gap-3">
          <Link
            href="/register"
            className="rounded-md bg-marquee px-6 py-3 font-medium text-ink transition-colors hover:bg-marquee-soft"
          >
            Start your list
          </Link>
          <Link
            href="/movies"
            className="rounded-md border border-velvet-2 px-6 py-3 font-medium text-bone transition-colors hover:border-marquee/40"
          >
            Browse films
          </Link>
        </div>
        <div className="bulb-row mx-auto mt-10 h-3.5 w-48 opacity-70" aria-hidden />
      </section>

      <section className="pb-20">
        <SectionHeader title="On everyone's list" />
        {popular.length === 0 ? (
          <p className="text-ash-dim">Loading the marquee…</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {popular.map((m) => (
              <MovieCard key={m.id} movie={m} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const [watching, setWatching] = useState<Entry[]>([]);
  const [plan, setPlan] = useState<Entry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([api.entries("Watching"), api.entries("PlanToWatch")])
      .then(([w, p]) => {
        setWatching(w);
        setPlan(p);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="bulb-row mb-3 h-3 w-32 opacity-60" aria-hidden />
      <h1 className="marquee-text text-3xl text-bone">
        Welcome back, <span className="text-marquee">{user?.username}</span>
      </h1>

      <div className="mt-10 space-y-12">
        <EntryStrip
          title="Currently watching"
          entries={watching}
          loaded={loaded}
          emptyHref="/movies"
          emptyText="Nothing in progress — find something to start."
        />
        <EntryStrip
          title="Up next"
          entries={plan}
          loaded={loaded}
          emptyHref="/movies"
          emptyText="Your watchlist is empty. Add a few films you mean to get to."
        />
      </div>
    </div>
  );
}

function EntryStrip({
  title,
  entries,
  loaded,
  emptyHref,
  emptyText,
}: {
  title: string;
  entries: Entry[];
  loaded: boolean;
  emptyHref: string;
  emptyText: string;
}) {
  return (
    <section>
      <SectionHeader title={title} />
      {!loaded ? (
        <p className="text-ash-dim">Loading…</p>
      ) : entries.length === 0 ? (
        <Link
          href={emptyHref}
          className="block rounded-lg border border-dashed border-velvet-2 px-5 py-8 text-center text-ash transition-colors hover:border-marquee/40 hover:text-bone"
        >
          {emptyText}
        </Link>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {entries.map((e) => (
            <Link
              key={e.id}
              href={`/movies/${e.movie.id}`}
              className="group w-32 shrink-0"
            >
              <div className="aspect-[2/3] overflow-hidden rounded-lg border border-velvet-2">
                <Poster title={e.movie.title} posterUrl={e.movie.posterUrl} />
              </div>
              <p className="mt-2 line-clamp-1 text-sm text-bone group-hover:text-marquee-soft">
                {e.movie.title}
              </p>
              <div className="mt-1">
                <StatusBadge status={e.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <h2 className="marquee-text text-xl text-bone">{title}</h2>
      <div className="bulb-row h-3 flex-1 opacity-40" aria-hidden />
    </div>
  );
}
