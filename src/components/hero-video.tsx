"use client";

import { useEffect, useRef, useState } from "react";

export function HeroVideo({
  src,
  poster,
}: {
  src: string;
  poster: string;
}) {
  const [motion, setMotion] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setMotion(!media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const slow = () => {
      video.defaultPlaybackRate = 0.75;
      video.playbackRate = 0.75;
    };
    slow();
    video.addEventListener("loadedmetadata", slow);
    video.addEventListener("play", slow);
    return () => {
      video.removeEventListener("loadedmetadata", slow);
      video.removeEventListener("play", slow);
    };
  }, [motion]);

  return (
    <>
      {/* Poster stays visible until the film starts, and when motion is reduced. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {motion ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          poster={poster}
          aria-hidden
        >
          <source src={src} type="video/mp4" />
        </video>
      ) : null}
    </>
  );
}
