"use client";

import { SectionMark } from "@/components/controls";
import { Icon } from "@/components/icon";
import type { TripReview } from "@/lib/format-body";
import { useState } from "react";

export function ReviewRotator({ reviews }: { reviews: TripReview[] }) {
  const [index, setIndex] = useState(0);
  if (reviews.length === 0) return null;

  const review = reviews[index];
  const move = (step: number) => setIndex((current) => (current + step + reviews.length) % reviews.length);

  return (
    <section
      id="reviews"
      className="mt-12 scroll-mt-44"
      aria-roledescription="carousel"
      aria-label="What our clients say"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-serif text-2xl tracking-tight text-ink">
          <SectionMark name="quote" />
          What our clients say
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-forest"
            aria-label="Previous review"
            onClick={() => move(-1)}
          >
            <Icon name="chevron-left" className="h-4 w-4" />
          </button>
          <p className="min-w-14 text-center text-sm text-muted">
            {index + 1} / {reviews.length}
          </p>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-forest"
            aria-label="Next review"
            onClick={() => move(1)}
          >
            <Icon name="chevron-right" className="h-4 w-4" />
          </button>
        </div>
      </div>

      <blockquote className="mt-4 rounded-3xl border border-line border-l-[3px] border-l-gold bg-card px-5 py-5" aria-live="polite">
        {review.title ? (
          <p className="font-serif text-xl leading-snug text-forest" dangerouslySetInnerHTML={{ __html: review.title }} />
        ) : null}
        <div
          className={`leading-relaxed [&_p+p]:mt-3 ${review.title ? "mt-3" : ""}`}
          dangerouslySetInnerHTML={{ __html: review.quote }}
        />
        {review.who ? <p className="mt-4 text-sm text-muted">{review.who}</p> : null}
      </blockquote>

      <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Choose a review">
        {reviews.map((item, itemIndex) => (
          <button
            key={`${item.who}-${itemIndex}`}
            type="button"
            role="tab"
            aria-selected={itemIndex === index}
            aria-label={`Review ${itemIndex + 1} of ${reviews.length}${item.who ? `, ${item.who}` : ""}`}
            className={`h-2.5 rounded-full ${itemIndex === index ? "w-6 bg-forest" : "w-2.5 bg-line"}`}
            onClick={() => setIndex(itemIndex)}
          />
        ))}
      </div>
    </section>
  );
}
