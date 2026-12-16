"use client";

import { bannerLines, detailsHtml } from "@/lib/alerts";
import { useEffect, useId, useRef, useState } from "react";

export type AlertNoticeItem = {
  id: string;
  message: string;
  linkWord: string;
  details: string;
};

export function AlertNotice({ alerts }: { alerts: AlertNoticeItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = alerts.find((alert) => alert.id === openId) ?? null;
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const details = open ? detailsHtml(open.details) : "";

  useEffect(() => {
    if (!openId) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenId(null);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [openId]);

  if (alerts.length === 0) return null;

  return (
    <div>
      <div className="space-y-3">
        {alerts.map((alert) => {
          const linked = Boolean(alert.details.trim());
          const lines = bannerLines(alert.message, alert.linkWord, linked);
          return (
            <aside key={alert.id} aria-label="Notice" className="border border-line bg-card px-5 py-4 text-center text-[15px] leading-relaxed text-[#3e5348]">
              {lines.map((line, index) => (
                <p key={`${alert.id}-${index}`} className={index > 0 ? "mt-1" : undefined}>
                  {line.map((part, partIndex) =>
                    part.link ? (
                      <button
                        key={partIndex}
                        type="button"
                        onClick={() => setOpenId(alert.id)}
                        className="inline cursor-pointer border-0 bg-transparent p-0 font-semibold text-forest underline decoration-forest/30 underline-offset-2 hover:text-pine"
                      >
                        {part.text}
                      </button>
                    ) : (
                      <span key={partIndex}>{part.text}</span>
                    ),
                  )}
                </p>
              ))}
            </aside>
          );
        })}
      </div>
      <div className="mt-4 border-t border-ink/70" aria-hidden />
      {open && details ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-forest/45 px-4 py-16" onClick={() => setOpenId(null)}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative w-full max-w-2xl bg-card px-8 py-10 text-center shadow-[0_24px_60px_-28px_rgba(23,53,42,0.7)] outline-none"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpenId(null)}
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center bg-moss text-xl leading-none text-paper hover:bg-pine"
              aria-label="Close"
            >
              ×
            </button>
            <div
              id={titleId}
              className="space-y-4 text-[1.05rem] leading-relaxed text-ink [&_strong]:text-lg [&_strong]:font-bold [&_strong]:text-forest"
              dangerouslySetInnerHTML={{ __html: details }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
