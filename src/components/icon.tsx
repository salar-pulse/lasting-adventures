import type { ReactNode } from "react";

export type IconName =
  | "calendar"
  | "calendar-check"
  | "route"
  | "mountain"
  | "tag"
  | "chevron"
  | "chevron-left"
  | "chevron-right"
  | "quote"
  | "question"
  | "list"
  | "compass"
  | "people"
  | "pin"
  | "pack"
  | "photo"
  | "search"
  | "expand"
  | "weather"
  | "lodging"
  | "bus"
  | "form"
  | "gift"
  | "link";

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {mark[name]}
    </svg>
  );
}

const mark: Record<IconName, ReactNode> = {
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3.5v3M16 3.5v3M4 10h16" />
      <path d="M9 15h2.5" />
    </>
  ),
  "calendar-check": (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3.5v3M16 3.5v3M4 10h16" />
      <path d="m9 15 2 2 4-4" />
    </>
  ),
  route: (
    <>
      <circle cx="6.5" cy="6.5" r="2" />
      <circle cx="17.5" cy="17.5" r="2" />
      <path d="M8.2 8c3.2.4 3.4 7.2 6.6 7.6" />
    </>
  ),
  mountain: (
    <>
      <path d="M3 18.5 8.5 9l3.8 5.2L15 11l6 7.5" />
      <path d="M3 18.5h18" />
    </>
  ),
  tag: (
    <>
      <path d="M12.2 4.5h6.3v6.3l-8.2 8.2a1.8 1.8 0 0 1-2.5 0l-3.6-3.6a1.8 1.8 0 0 1 0-2.5l8-8.4Z" />
      <circle cx="16.2" cy="8.2" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m14 6-6 6 6 6" />,
  "chevron-right": <path d="m10 6 6 6-6 6" />,
  quote: (
    <path
      fill="currentColor"
      stroke="none"
      d="M5.2 16.8c-1.4 0-2.4-1-2.4-2.3 0-1.6 1.2-2.9 2.9-3.1.2-1.2 1-2.2 2.1-2.5l.3 1.3c-.7.3-1.1.8-1.2 1.5.3-.15.6-.25 1-.25 1.2 0 2.1.9 2.1 2.1s-.9 2.15-2.2 2.15H5.2zm8.6 0c-1.4 0-2.4-1-2.4-2.3 0-1.6 1.2-2.9 2.9-3.1.2-1.2 1-2.2 2.1-2.5l.3 1.3c-.7.3-1.1.8-1.2 1.5.3-.15.6-.25 1-.25 1.2 0 2.1.9 2.1 2.1s-.9 2.15-2.2 2.15H13.8z"
    />
  ),
  pin: (
    <>
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
      <circle cx="12" cy="11" r="2.2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  expand: (
    <>
      <path d="M9 4H4v5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
    </>
  ),
  pack: (
    <>
      <path d="M8 8.5V7a4 4 0 0 1 8 0v1.5" />
      <path d="M6.5 8.5h11a1.5 1.5 0 0 1 1.5 1.5v7.2a2.3 2.3 0 0 1-2.3 2.3H7.3A2.3 2.3 0 0 1 5 17.2V10a1.5 1.5 0 0 1 1.5-1.5Z" />
      <path d="M5 13.5h14" />
    </>
  ),
  photo: (
    <>
      <path d="M8.2 7.2 9.3 5.5h5.4l1.1 1.7" />
      <rect x="3.5" y="7.2" width="17" height="11.3" rx="2" />
      <circle cx="12" cy="12.8" r="2.6" />
    </>
  ),
  question: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M9.5 9.6a2.5 2.5 0 0 1 4.4 1.6c0 1.6-2.4 1.8-2.4 3.3" />
      <path d="M12 17.2h.01" />
    </>
  ),
  list: (
    <>
      <path d="M9 7h11M9 12h11M9 17h11" />
      <circle cx="5" cy="7" r="1" fill="currentColor" stroke="none" />
      <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="5" cy="17" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="m14.8 9.2-1.3 4.3-4.3 1.3 1.3-4.3 4.3-1.3Z" />
    </>
  ),
  people: (
    <>
      <circle cx="12" cy="8" r="3" />
      <path d="M6 19c1.1-2.8 3.2-4 6-4s4.9 1.2 6 4" />
    </>
  ),
  weather: (
    <>
      <circle cx="8.2" cy="8.2" r="2.4" />
      <path d="M8.2 3.8v1.1M8.2 11.5v1.1M3.8 8.2h1.1M11.5 8.2h1.1" />
      <path d="M8 17.2h9.2a3 3 0 0 0 .2-6 3.8 3.8 0 0 0-7.2-1.1A3.3 3.3 0 0 0 8 17.2Z" />
    </>
  ),
  lodging: (
    <>
      <path d="M4 11.5 12 5l8 6.5" />
      <path d="M6.5 10.5V19h11v-8.5" />
      <path d="M10 19v-5h4v5" />
    </>
  ),
  bus: (
    <>
      <rect x="4" y="5" width="16" height="12" rx="2" />
      <path d="M4 11h16M8 17v2M16 17v2" />
      <circle cx="8" cy="14.2" r="1" fill="currentColor" stroke="none" />
      <circle cx="16" cy="14.2" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  form: (
    <>
      <path d="M7 4.5h7.5L19 9v10.5H7A1.5 1.5 0 0 1 5.5 18V6A1.5 1.5 0 0 1 7 4.5Z" />
      <path d="M14.5 4.5V9H19" />
      <path d="M8.5 12.5h7M8.5 16h5" />
    </>
  ),
  gift: (
    <>
      <rect x="4.5" y="10" width="15" height="9.5" rx="1.5" />
      <path d="M4.5 13.5h15M12 10v9.5" />
      <path d="M12 10c-2.4 0-4-1.2-4-2.7S9.4 5 10.6 5.8 12 8.2 12 10c0-1.8.4-3.4 1.4-4.2S16 6 16 7.3 14.4 10 12 10Z" />
    </>
  ),
  link: (
    <>
      <path d="M10 13.5 8.2 15.3a3 3 0 0 1-4.2-4.2L6.8 8.3a3 3 0 0 1 4.2 0" />
      <path d="M14 10.5 15.8 8.7a3 3 0 0 1 4.2 4.2L17.2 15.7a3 3 0 0 1-4.2 0" />
      <path d="m9.5 14.5 5-5" />
    </>
  ),
};
