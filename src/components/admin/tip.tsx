"use client";

import { useState } from "react";

export function Tip({ text }: { text: string }) {
  const [place, setPlace] = useState<{ top: number; left: number; below: boolean } | null>(null);

  function show(target: HTMLButtonElement) {
    const rect = target.getBoundingClientRect();
    const below = rect.top < 96;
    setPlace({
      top: below ? rect.bottom + 8 : rect.top - 8,
      left: Math.min(window.innerWidth - 132, Math.max(132, rect.left + rect.width / 2)),
      below,
    });
  }

  return (
    <span className="ml-1.5 inline-flex align-middle">
      <button
        type="button"
        aria-label={text}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-line bg-paper text-[10px] font-semibold leading-none text-muted hover:border-pine hover:text-forest"
        onMouseEnter={(event) => show(event.currentTarget)}
        onFocus={(event) => show(event.currentTarget)}
        onMouseLeave={() => setPlace(null)}
        onBlur={() => setPlace(null)}
      >
        i
      </button>
      {place ? (
        <span
          role="tooltip"
          style={{ top: place.top, left: place.left }}
          className={`fixed z-50 w-60 -translate-x-1/2 rounded-xl border border-line bg-card px-3 py-2 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-ink shadow-lg ${place.below ? "" : "-translate-y-full"}`}
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}
