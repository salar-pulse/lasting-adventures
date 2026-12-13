"use client";

import type { HomeReviewBlock } from "@/lib/google-review-types";
import { useState } from "react";

export function HomeReviews({ block }: { block: HomeReviewBlock }) {
  const columns = block.reviews.length === 1 ? "max-w-xl" : block.reviews.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 lg:px-6" aria-labelledby="google-reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-moss">Google reviews</p>
          <h2 id="google-reviews-heading" className="mt-1 font-serif text-4xl tracking-tight text-forest">
            {block.headline}
          </h2>
          {block.intro ? <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{block.intro}</p> : null}
        </div>
        <ReviewSummary rating={block.rating} count={block.count} listingUrl={block.listingUrl} />
      </div>
      {block.reviews.length > 0 ? <ul className={`mt-6 grid gap-4 ${columns}`}>
        {block.reviews.map((review) => (
          <li key={review.id}>
            <figure className="flex h-full flex-col rounded-3xl border border-line bg-card p-5">
              <Stars rating={review.rating} />
              <blockquote className="mt-3 text-sm leading-relaxed">“{review.quote}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <Avatar src={review.photo} name={review.author} />
                <span>
                  {review.url ? (
                    <a href={review.url} target="_blank" rel="noreferrer" className="font-medium text-forest underline-offset-2 hover:underline">
                      {review.author}
                    </a>
                  ) : (
                    <span className="font-medium text-forest">{review.author}</span>
                  )}
                  <span className="mt-0.5 block text-sm text-muted">{review.when ? `${review.when} on Google` : "On Google"}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul> : null}
    </section>
  );
}

function ReviewSummary({ rating, count, listingUrl }: { rating: number | null; count: number | null; listingUrl: string }) {
  if (rating == null && count == null) return null;
  const label = [rating != null ? rating.toFixed(1) : null, count != null ? `${count.toLocaleString("en-US")} reviews` : null].filter(Boolean).join(" · ");
  const className = "text-sm font-medium text-forest";
  return listingUrl ? (
    <a href={listingUrl} target="_blank" rel="noreferrer" className={`${className} underline-offset-2 hover:underline`}>
      {label} on Google
    </a>
  ) : (
    <p className={className}>{label} on Google</p>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <p className="text-gold" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(rating)}
      <span className="text-line">{"★".repeat(5 - rating)}</span>
    </p>
  );
}

function Avatar({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage font-medium text-forest" aria-hidden>
        {name.slice(0, 1).toUpperCase()}
      </span>
    );
  }
  return (
    // Profile photos come from Google and are not part of the site library.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" onError={() => setFailed(true)} />
  );
}
