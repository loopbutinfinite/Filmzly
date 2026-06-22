"use client";

import { useState } from "react";

export function RatingStars({
  value,
  size = 16,
}: {
  value: number;
  size?: number;
}) {
  const pct = Math.max(0, Math.min(100, (value / 10) * 100));
  return (
    <span
      className="relative inline-block leading-none"
      style={{ fontSize: size }}
      aria-label={`${value} out of 10`}
      title={`${value} / 10`}
    >
      <span className="text-velvet-2">★★★★★</span>
      <span
        className="absolute left-0 top-0 overflow-hidden text-marquee"
        style={{ width: `${pct}%` }}
      >
        ★★★★★
      </span>
    </span>
  );
}

export function RatingPicker({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value ?? 0;

  return (
    <div className="flex items-center gap-3">
      <div
        className="flex gap-0.5"
        onMouseLeave={() => setHover(null)}
        role="radiogroup"
        aria-label="Your rating, 1 to 10"
      >
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} out of 10`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(value === n ? null : n)}
            className={`text-xl leading-none transition-transform hover:scale-110 ${
              n <= shown ? "text-marquee" : "text-velvet-2"
            }`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="font-mono text-sm text-ash">
        {value ? `${value}/10` : "—"}
      </span>
    </div>
  );
}
