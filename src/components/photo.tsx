"use client";

import { useState } from "react";

export function Photo({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div className={`bg-[linear-gradient(160deg,#17352a,#3f6d54)] ${className ?? ""}`} aria-hidden />;
  }
  return (
    // Remote park photography is served from the existing site until assets move into this project.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />
  );
}
