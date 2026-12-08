import { Photo } from "@/components/photo";
import type { ReactNode } from "react";

/**
 * Shared photo header.
 * cover — trip pages: tall frame, breadcrumbs and title on the photo.
 * band — overview pages: one short height, breadcrumbs at the top, title at the foot.
 */
export function PageBanner({
  src,
  alt = "",
  variant,
  children,
}: {
  src: string | null;
  alt?: string;
  variant: "cover" | "band";
  children?: ReactNode;
}) {
  if (variant === "band") {
    return (
      <div className="relative h-72 overflow-hidden bg-forest sm:h-80">
        <Photo src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover object-[center_30%]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-forest/80 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-forest via-forest/55 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-between px-4 pb-4 pt-[max(1rem,calc(8.6875rem-var(--site-header,6.625rem)))] lg:px-6">{children}</div>
      </div>
    );
  }

  return (
    <header className="relative min-h-[22rem] bg-forest sm:min-h-[420px]">
      <Photo src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover opacity-80" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/40 to-forest/10" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-forest/75 to-transparent" />
      <div className="relative mx-auto flex min-h-[22rem] max-w-6xl flex-col justify-between px-4 pb-5 pt-[max(1.25rem,calc(8.6875rem-var(--site-header,6.625rem)))] sm:min-h-[420px] sm:pb-6 lg:px-6">{children}</div>
    </header>
  );
}
