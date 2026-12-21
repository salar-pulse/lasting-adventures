"use client";

import { AlertChoice } from "@/components/admin/alert-choice";
import { ControlButton } from "@/components/admin/control-icons";
import { alertMenuLabel, type AlertOption } from "@/lib/alerts";
import { useEffect, useRef, useState } from "react";

export function PageAlertDesk({ ids, alerts, onChange }: { ids: string[]; alerts: AlertOption[]; onChange: (ids: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const placed = new Set(ids);
  const choices = alerts.filter((alert) => !placed.has(alert.id)).sort((a, b) => alertMenuLabel(a).localeCompare(alertMenuLabel(b), undefined, { sensitivity: "base" }));

  useEffect(() => {
    if (!open) return;
    function away(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="grid gap-3">
      {ids.map((id) => {
        const alert = alerts.find((item) => item.id === id);
        return (
          <details key={id} className="rounded-3xl border border-line bg-card" open>
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-xl tracking-tight text-forest">{alert?.kind === "callout" ? "Callout" : "Alert"}</span>
                <span className="block truncate text-xs text-muted">{alert?.name || "This alert is no longer published"}</span>
              </span>
              <ControlButton label="Remove" name="remove" onClick={() => onChange(ids.filter((item) => item !== id))} />
            </summary>
            <div className="grid gap-3 border-t border-line px-4 py-4">
              <AlertChoice alertId={id} alerts={alerts} onChange={(alertId) => onChange(ids.map((item) => (item === id ? alertId : item)).filter(Boolean))} />
            </div>
          </details>
        );
      })}
      <div ref={root} className="relative">
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Add a section"
          disabled={choices.length === 0}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-forest text-paper disabled:opacity-40"
          onClick={() => setOpen((value) => !value)}
        >
          <svg viewBox="0 0 24 24" className={`h-5 w-5 ${open ? "rotate-45" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
        {open ? (
          <div role="menu" aria-label="Add a section" className="absolute bottom-12 left-0 z-10 max-h-80 min-w-52 overflow-auto rounded-2xl border border-line bg-card py-1 shadow-lg">
            {choices.map((alert) => (
              <button
                key={alert.id}
                type="button"
                role="menuitem"
                className="block w-full px-3 py-2 text-left text-sm text-forest hover:bg-paper"
                onClick={() => {
                  onChange([...ids, alert.id]);
                  setOpen(false);
                }}
              >
                {alertMenuLabel(alert).charAt(0).toUpperCase() + alertMenuLabel(alert).slice(1)}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
