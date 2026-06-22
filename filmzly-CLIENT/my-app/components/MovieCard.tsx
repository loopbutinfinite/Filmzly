import Link from "next/link";
import type { Movie } from "@/lib/types";
import { Poster } from "./Poster";
import { RatingStars } from "./StarRating";

export function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link
      href={`/movies/${movie.id}`}
      className="group block overflow-hidden rounded-lg border border-velvet-2 bg-velvet transition-all hover:-translate-y-1 hover:border-marquee/40 hover:shadow-lg hover:shadow-black/40"
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        <Poster
          title={movie.title}
          posterUrl={movie.posterUrl}
          className="transition-transform duration-300 group-hover:scale-105"
        />
        {movie.averageRating != null && (
          <div className="absolute right-2 top-2 rounded-md bg-ink/80 px-1.5 py-0.5 font-mono text-xs text-marquee backdrop-blur">
            ★ {movie.averageRating.toFixed(1)}
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-1 font-medium text-bone group-hover:text-marquee-soft">
          {movie.title}
        </h3>
        <p className="mt-0.5 text-xs text-ash-dim">
          {movie.year ?? "—"}
          {movie.genre ? ` · ${movie.genre}` : ""}
        </p>
        {movie.averageRating != null ? (
          <div className="mt-2 flex items-center gap-1.5">
            <RatingStars value={movie.averageRating} size={12} />
            <span className="text-[11px] text-ash-dim">
              ({movie.ratingCount})
            </span>
          </div>
        ) : (
          <p className="mt-2 text-[11px] text-ash-dim">No ratings yet</p>
        )}
      </div>
    </Link>
  );
}
