"use client";

import { useState } from "react";

function hue(title: string): number {
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) % 360;
  return h;
}

function initials(title: string): string {
  return title
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function Poster({
  title,
  posterUrl,
  className = "",
}: {
  title: string;
  posterUrl?: string | null;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const showImage = posterUrl && !broken;

  if (showImage) {
    return (
      <img
        src={posterUrl}
        alt={`${title} poster`}
        onError={() => setBroken(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const h = hue(title);
  return (
    <div
      className={`flex h-full w-full items-center justify-center ${className}`}
      style={{
        background: `linear-gradient(150deg, hsl(${h} 30% 16%), hsl(${(h + 40) % 360} 35% 9%))`,
      }}
      aria-label={`${title} placeholder poster`}
    >
      <span className="marquee-text text-3xl text-marquee/80">
        {initials(title) || "?"}
      </span>
    </div>
  );
}
