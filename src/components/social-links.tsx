import type { SocialLink, SocialPlatform } from "@/lib/social";
import { socialLabel } from "@/lib/social";
import type { ReactNode } from "react";

const sizes = {
  sm: { button: "h-8 w-8", glyph: "h-[15px] w-[15px]" },
  md: { button: "h-9 w-9", glyph: "h-4 w-4" },
};

const tones = {
  gold: "border-gold text-gold hover:bg-gold hover:text-forest focus-visible:outline-gold",
  forest: "border-forest text-forest hover:bg-forest hover:text-paper focus-visible:outline-forest",
};

export function SocialLinks({
  links,
  className = "",
  size = "md",
  tone = "gold",
  onNavigate,
}: {
  links: SocialLink[];
  className?: string;
  size?: keyof typeof sizes;
  tone?: keyof typeof tones;
  onNavigate?: () => void;
}) {
  if (links.length === 0) return null;
  return (
    <nav aria-label="Social" className={`flex items-center gap-1.5 ${className}`}>
      {links.map((item) => (
        <a
          key={`${item.platform}-${item.href}`}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          aria-label={socialLabel(item.platform)}
          onClick={onNavigate}
          className={`inline-flex ${sizes[size].button} shrink-0 items-center justify-center rounded-full border transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${tones[tone]}`}
        >
          <SocialIcon platform={item.platform} className={sizes[size].glyph} />
        </a>
      ))}
    </nav>
  );
}

export function SocialIcon({ platform, className = "h-5 w-5" }: { platform: SocialPlatform; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {mark[platform]}
    </svg>
  );
}

const mark: Record<SocialPlatform, ReactNode> = {
  facebook: <path fill="currentColor" d="M14.7 8.4h-1.9V7c0-.5.3-.7.7-.7h1.2V4.3h-2.1c-1.8 0-2.4 1.4-2.4 2.7v1.4H8.4v2.3h1.8V19h2.5v-8.3h1.8l.2-2.3Z" />,
  instagram: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M8 3.6h8A4.4 4.4 0 0 1 20.4 8v8a4.4 4.4 0 0 1-4.4 4.4H8A4.4 4.4 0 0 1 3.6 16V8A4.4 4.4 0 0 1 8 3.6Zm8 1.7H8A2.7 2.7 0 0 0 5.3 8v8A2.7 2.7 0 0 0 8 18.7h8A2.7 2.7 0 0 0 18.7 16V8A2.7 2.7 0 0 0 16 5.3ZM12 8.1a3.9 3.9 0 1 0 0 7.8 3.9 3.9 0 0 0 0-7.8Zm0 1.7a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM16.8 6.3a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Z"
    />
  ),
  tripadvisor: (
    <>
      <circle cx="8" cy="11.2" r="3.3" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16" cy="11.2" r="3.3" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="8" cy="11.2" r="1.15" fill="currentColor" />
      <circle cx="16" cy="11.2" r="1.15" fill="currentColor" />
      <path d="M10.1 15.2c.5.8 1.2 1.4 1.9 1.7.7-.3 1.4-.9 1.9-1.7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  youtube: (
    <>
      <rect x="3.2" y="6.4" width="17.6" height="11.2" rx="3" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path fill="currentColor" d="M10.6 9.4v5.2l4.6-2.6-4.6-2.6Z" />
    </>
  ),
  x: <path fill="currentColor" d="M5.2 5.2h2.7l3.3 4.4 3.6-4.4h2.5l-4.8 5.8 5.3 7.8h-2.7l-3.7-5.3-4 5.3H4.8l5.2-6.7-4.8-6.9Z" />,
  tiktok: (
    <path
      fill="currentColor"
      d="M14.2 3.6c.5 2.3 1.8 3.8 4.2 4.1v2.4c-1.4.1-2.7-.3-3.8-1.1v5.6a5.1 5.1 0 1 1-5.1-5.1c.2 0 .5 0 .7.1v2.5a2.6 2.6 0 1 0 1.9 2.5V3.6h2.1Z"
    />
  ),
  linkedin: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="8.2" cy="8.6" r="0.9" fill="currentColor" />
      <path d="M8.2 11.2V16.2M12 16.2v-2.8c0-1.1.8-1.9 1.9-1.9s1.8.8 1.8 1.9v2.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  pinterest: (
    <>
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M9.6 17.2V7.8h2.8a2.7 2.7 0 0 1 0 5.4H9.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};
