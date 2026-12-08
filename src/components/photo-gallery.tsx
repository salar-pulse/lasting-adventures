"use client";

import { Icon } from "@/components/icon";
import { useEffect, useState } from "react";

export function PhotoGallery({ photos }: { photos: { src: string; alt: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open == null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowRight") setOpen((index) => (index == null ? index : (index + 1) % photos.length));
      if (event.key === "ArrowLeft") setOpen((index) => (index == null ? index : (index - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, photos.length]);

  if (photos.length === 0) return null;
  const current = open == null ? null : photos[open];

  return (
    <section className="mt-12" aria-label="Photos">
      <div className={`grid gap-2 ${photos.length > 1 ? "grid-cols-2" : "grid-cols-1"} ${photos.length > 2 ? "sm:grid-cols-3" : ""}`}>
        {photos.map((photo, index) => (
          <button
            key={`${photo.src}-${index}`}
            type="button"
            className="group relative overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            onClick={() => setOpen(index)}
            aria-label={photo.alt ? `Open photo: ${photo.alt}` : `Open photo ${index + 1}`}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              className={`w-full object-cover transition duration-300 group-hover:scale-[1.04] group-focus-visible:scale-[1.04] ${photos.length === 1 ? "aspect-[16/8]" : "aspect-[4/3]"}`}
            />
            <span className="absolute inset-0 bg-ink/0 transition duration-300 group-hover:bg-ink/25 group-focus-visible:bg-ink/25" aria-hidden />
            <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 scale-90 items-center justify-center rounded-full bg-forest text-paper opacity-0 shadow-sm transition duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
              <Icon name="expand" className="h-6 w-6" />
            </span>
          </button>
        ))}
      </div>
      {current && open != null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Photo slideshow"
          onClick={() => setOpen(null)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 inline-flex h-10 items-center rounded-full bg-paper px-4 text-sm font-semibold text-ink"
            onClick={() => setOpen(null)}
          >
            Close
          </button>
          {photos.length > 1 ? (
            <button
              type="button"
              className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-ink sm:left-6"
              aria-label="Previous photo"
              onClick={(event) => {
                event.stopPropagation();
                setOpen((index) => (index == null ? index : (index - 1 + photos.length) % photos.length));
              }}
            >
              <Icon name="chevron-left" className="h-5 w-5" />
            </button>
          ) : null}
          <img
            src={current.src}
            alt={current.alt}
            className="max-h-[82vh] max-w-[min(100%,56rem)] rounded-2xl object-contain"
            onClick={(event) => event.stopPropagation()}
          />
          {photos.length > 1 ? (
            <button
              type="button"
              className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-ink sm:right-6"
              aria-label="Next photo"
              onClick={(event) => {
                event.stopPropagation();
                setOpen((index) => (index == null ? index : (index + 1) % photos.length));
              }}
            >
              <Icon name="chevron-right" className="h-5 w-5" />
            </button>
          ) : null}
          <p className="absolute bottom-4 text-sm text-paper">
            {open + 1} / {photos.length}
          </p>
        </div>
      ) : null}
    </section>
  );
}
