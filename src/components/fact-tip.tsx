"use client";

import { useId, useState } from "react";

export function FactTip({ text, label }: { text: string; label: string }) {
  const id = useId();
  const [place, setPlace] = useState<{ top: number; left: number; below: boolean } | null>(null);

  function show(target: HTMLButtonElement) {
    const rect = target.getBoundingClientRect();
    const below = rect.top < 140;
    const width = Math.min(288, window.innerWidth - 24);
    setPlace({
      top: below ? rect.bottom + 8 : rect.top - 8,
      left: Math.min(window.innerWidth - width / 2 - 12, Math.max(width / 2 + 12, rect.left + rect.width / 2)),
      below,
    });
  }

  return (
    <span className="ml-1 inline-flex align-middle">
      <button
        type="button"
        aria-label={`${label}: ${text}`}
        aria-describedby={place ? id : undefined}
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
          id={id}
          role="tooltip"
          style={{ top: place.top, left: place.left }}
          className={`fixed z-50 w-[min(18rem,calc(100vw-1.5rem))] -translate-x-1/2 rounded-xl border border-line bg-card px-3 py-2 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-ink shadow-lg ${place.below ? "" : "-translate-y-full"}`}
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}
