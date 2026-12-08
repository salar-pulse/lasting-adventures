"use client";

import type { MouseEvent, ReactNode } from "react";

export type ControlName = "up" | "down" | "remove" | "hide" | "show" | "edit";

export function ControlButton({
  label,
  name,
  disabled,
  onClick,
}: {
  label: string;
  name: ControlName;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={(event) => hold(event, onClick)}
      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-black/5 disabled:opacity-30 ${name === "remove" ? "text-clay" : "text-moss"}`}
    >
      <ControlIcon name={name} />
    </button>
  );
}

function hold(event: MouseEvent, run: () => void) {
  event.preventDefault();
  event.stopPropagation();
  run();
}

function ControlIcon({ name }: { name: ControlName }) {
  const pen = (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </>
  );
  const paths: Record<ControlName, ReactNode> = {
    up: <path d="M6 14l6-6 6 6" />,
    down: <path d="M6 10l6 6 6-6" />,
    hide: (
      <>
        <path d="M3 3l18 18" />
        <path d="M10.6 6.1A11 11 0 0 1 12 6c5.5 0 9.2 4.2 10.2 6a16 16 0 0 1-2.2 2.8" />
        <path d="M6.2 6.7C4 8.2 2.6 10.4 1.8 12c1 1.8 4.7 6 10.2 6 1.5 0 2.8-.3 4-.9" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      </>
    ),
    show: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    edit: pen,
    remove: (
      <>
        <path d="M4 7h16" />
        <path d="M9 7V5h6v2" />
        <path d="M7 7l1 13h8l1-13" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-4 w-4">
      {paths[name]}
    </svg>
  );
}
