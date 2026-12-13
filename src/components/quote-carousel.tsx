"use client";

import { Children, useEffect, useState, type ReactNode } from "react";

const intervalMs = 7000;

export function QuoteCarousel({ label, children }: { label: string; children: ReactNode }) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, paused, reduceMotion, index]);

  if (count === 0) return null;
  if (count === 1) return slides[0];

  function show(next: number) {
    setIndex((next + count) % count);
  }

  function hold() {
    setPaused(true);
  }

  function release(event: { currentTarget: Node; relatedTarget: EventTarget | null }) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    setPaused(false);
  }

  return (
    <div
      className="mt-8"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={hold}
      onMouseLeave={release}
      onFocus={hold}
      onBlur={release}
    >
      <div className="overflow-hidden">
        <div
          className={`flex ${reduceMotion ? "" : "transition-transform duration-500 ease-out"}`}
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide, slideIndex) => (
            <div
              key={slideIndex}
              className="w-full shrink-0"
              aria-hidden={slideIndex !== index}
              inert={slideIndex === index ? undefined : true}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <button type="button" className={controlClass} aria-label="Previous review" onClick={() => show(index - 1)}>
          <Arrow direction="previous" />
        </button>
        <div className="flex items-center gap-2" role="group" aria-label="Choose a review">
          {slides.map((_, slideIndex) => (
            <button
              key={slideIndex}
              type="button"
              className={`h-2.5 w-2.5 rounded-full ${slideIndex === index ? "bg-forest" : "bg-line hover:bg-moss"}`}
              aria-label={`Show review ${slideIndex + 1} of ${count}`}
              aria-current={slideIndex === index ? "true" : undefined}
              onClick={() => show(slideIndex)}
            />
          ))}
        </div>
        <button type="button" className={controlClass} aria-label="Next review" onClick={() => show(index + 1)}>
          <Arrow direction="next" />
        </button>
      </div>
    </div>
  );
}

const controlClass = "flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-forest hover:border-moss";

function Arrow({ direction }: { direction: "previous" | "next" }) {
  const path = direction === "previous" ? "M15 6 9 12l6 6" : "M9 6l6 6-6 6";
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
