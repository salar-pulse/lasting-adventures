"use client";

import { sentenceHeading } from "@/lib/heading";
import type { HeroSlide } from "@/lib/home-sections";
import { useEffect, useState } from "react";

export function HeroRotator({
  slides,
  pace,
  poster,
  overlayColor,
  overlayOpacity,
}: {
  slides: HeroSlide[];
  pace: number;
  poster: string;
  overlayColor: string;
  overlayOpacity: number;
}) {
  const [cursor, setCursor] = useState({ slide: 0, video: 0 });
  const [motion, setMotion] = useState(true);
  const [paused, setPaused] = useState(false);
  const slide = slides[cursor.slide] ?? slides[0];
  const videos = slide && slide.videos.length > 0 ? slide.videos : [];
  const src = videos[cursor.video] ?? videos[0] ?? "";
  const rotating = slides.length > 1 || slides.some((item) => item.videos.length > 1);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setMotion(!media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!motion || paused || !rotating) return;
    const timer = window.setTimeout(() => {
      setCursor((current) => {
        const currentSlide = slides[current.slide] ?? slides[0];
        const count = currentSlide?.videos.length ?? 1;
        if (current.video + 1 < count) return { slide: current.slide, video: current.video + 1 };
        if (slides.length > 1) return { slide: (current.slide + 1) % slides.length, video: 0 };
        return { slide: current.slide, video: 0 };
      });
    }, pace * 1000);
    return () => window.clearTimeout(timer);
  }, [motion, paused, rotating, cursor, slides, pace]);

  if (!slide) return null;

  return (
    <section
      className="relative overflow-hidden bg-forest"
      aria-roledescription={slides.length > 1 ? "carousel" : undefined}
      aria-label={slides.length > 1 ? "Homepage messages" : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {motion && src ? <HeroFilm key={src} src={src} poster={poster} loop={!rotating} /> : null}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundColor: overlayWash(overlayColor, overlayOpacity) }} />
      <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-8 sm:pb-28 sm:pt-24 lg:px-6 lg:pb-36">
        <div key={cursor.slide} aria-live="polite">
          {slide.eyebrow ? <p className="text-base font-semibold uppercase tracking-[0.12em] text-[#f0c15a] sm:text-lg">{slide.eyebrow}</p> : null}
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight text-paper sm:text-6xl lg:text-7xl">{sentenceHeading(slide.title)}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-paper/90 sm:mt-5 sm:text-lg">{slide.text}</p>
          {slide.note ? <p className="mt-3 max-w-xl text-sm font-medium text-gold sm:text-base">{slide.note}</p> : null}
        </div>
        {slides.length > 1 ? (
          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Choose a message">
            {slides.map((item, index) => (
              <button
                key={`${item.title}-${index}`}
                type="button"
                role="tab"
                aria-selected={index === cursor.slide}
                aria-label={item.title}
                className={`h-2.5 rounded-full ${index === cursor.slide ? "w-6 bg-gold" : "w-2.5 bg-paper/50"}`}
                onClick={() => setCursor({ slide: index, video: 0 })}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function overlayWash(color: string, opacity: number) {
  const hex = /^#[0-9a-fA-F]{6}$/.test(color) ? color.slice(1) : "06120e";
  const red = Number.parseInt(hex.slice(0, 2), 16);
  const green = Number.parseInt(hex.slice(2, 4), 16);
  const blue = Number.parseInt(hex.slice(4, 6), 16);
  const alpha = Math.min(100, Math.max(0, opacity)) / 100;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function HeroFilm({ src, poster, loop }: { src: string; poster: string; loop: boolean }) {
  const [node, setNode] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!node) return;
    const slow = () => {
      node.defaultPlaybackRate = 0.75;
      node.playbackRate = 0.75;
    };
    slow();
    node.addEventListener("loadedmetadata", slow);
    node.addEventListener("play", slow);
    return () => {
      node.removeEventListener("loadedmetadata", slow);
      node.removeEventListener("play", slow);
    };
  }, [node]);

  return (
    <video className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop={loop} playsInline poster={poster} aria-hidden ref={setNode}>
      <source src={src} type="video/mp4" />
    </video>
  );
}
