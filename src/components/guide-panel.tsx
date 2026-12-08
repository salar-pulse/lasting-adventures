"use client";

import { XolaBook } from "@/components/xola-book";
import type { GuidePick } from "@/lib/guide-types";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Turn = { role: "user" | "guide"; text: string; picks?: GuidePick[] };

const tasks = [
  { id: "build", label: "Build an adventure", prompt: "Build an adventure for us.\nWhere:\nWhat kind of trip:\nHow long:\nWho’s coming:" },
  { id: "notes", label: "Summarize notes", prompt: "Summarize these notes and tell us which trip fits." },
  { id: "fit", label: "Which trip fits", prompt: "Which trip fits this group? " },
];

export function GuidePanel({ seller, phoneDisplay, phoneTel }: { seller: string; phoneDisplay: string; phoneTel: string }) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const promptField = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const field = promptField.current;
    if (!field) return;
    field.style.height = "0px";
    field.style.height = `${Math.min(Math.max(field.scrollHeight + 2, 76), 240)}px`;
  }, [prompt, open]);

  useEffect(() => {
    setOpen(window.localStorage.getItem("la-guide") === "open");
    function onOpen() {
      setOpen(true);
    }
    window.addEventListener("la-open-guide", onOpen);
    return () => window.removeEventListener("la-open-guide", onOpen);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.guide = open ? "open" : "closed";
    return () => {
      delete document.documentElement.dataset.guide;
    };
  }, [open]);

  function toggle() {
    setOpen((value) => {
      const next = !value;
      window.localStorage.setItem("la-guide", next ? "open" : "closed");
      return next;
    });
  }

  async function ask(text: string) {
    const question = text.trim();
    if (!question || pending) return;
    const history = [...turns, { role: "user" as const, text: question }];
    setTurns(history);
    setPrompt("");
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/guide/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: pathname,
          notes: showNotes ? notes : "",
          messages: history.map((turn) => ({ role: turn.role === "guide" ? "assistant" : "user", content: turn.text })),
        }),
      });
      const payload = (await response.json()) as { reply?: string; picks?: GuidePick[]; error?: string };
      if (!response.ok || !payload.reply) {
        setError(payload.error || "The guide could not answer just now.");
        setTurns((current) => current.slice(0, -1));
        setPrompt(question);
        return;
      }
      setTurns((current) => [...current, { role: "guide", text: payload.reply!, picks: payload.picks ?? [] }]);
    } catch {
      setError("The guide could not answer just now.");
      setTurns((current) => current.slice(0, -1));
      setPrompt(question);
    } finally {
      setPending(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-expanded={false}
        aria-label="Guide me"
        className="fixed bottom-0 right-0 z-40 hidden h-44 w-44 overflow-visible lg:block"
      >
        <span
          aria-hidden
          className="absolute bg-gold"
          style={{ top: -4, left: -4, right: 0, bottom: 0, clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }}
        />
        <span aria-hidden className="absolute inset-0 bg-forest" style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }} />
        <span className="absolute flex flex-col items-center gap-0.5 whitespace-nowrap text-sm font-semibold text-paper" style={{ left: "66%", top: "66%", transform: "translate(-50%, -50%) rotate(-45deg)" }}>
          <svg viewBox="0 0 20 20" className="shrink-0 fill-gold" style={{ width: "37.4px", height: "37.4px", marginBottom: "-5px" }} aria-hidden>
            <path d="M10 1.4 12.5 7l6 .5-4.6 3.9 1.5 5.8L10 14.2 4.6 17.2 6.1 11.4 1.5 7.5 7.5 7 10 1.4Z" />
          </svg>
          Guide Me
        </span>
      </button>
    );
  }

  return (
    <aside
      className="sticky top-[var(--site-header,5rem)] z-30 flex h-[calc(100dvh-var(--site-header,5rem))] w-full min-w-0 max-w-full shrink-0 flex-col overflow-hidden border-l border-line bg-card lg:w-[22rem]"
      aria-label="Guide"
    >
          <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 font-serif text-xl leading-none text-forest">
                <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 fill-gold" aria-hidden>
                  <path d="M10 1.4 12.5 7l6 .5-4.6 3.9 1.5 5.8L10 14.2 4.6 17.2 6.1 11.4 1.5 7.5 7.5 7 10 1.4Z" />
                </svg>
                Guide
              </p>
              <p className="mt-1 text-xs text-muted">Plan, summarize, and book from the catalog.</p>
            </div>
            <button type="button" onClick={toggle} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-xl leading-none text-forest hover:bg-paper" aria-label="Close guide" aria-expanded>
              <span aria-hidden>×</span>
            </button>
          </div>
          <div className="flex min-w-0 flex-wrap gap-2 border-b border-line px-3 py-2">
            {tasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => {
                  setPrompt(task.prompt);
                  setShowNotes(task.id === "notes");
                }}
                className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-forest hover:border-moss"
              >
                {task.label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {turns.length === 0 ? (
              <p className="text-sm leading-relaxed text-muted">
                Tell the guide who is going and what you want. It uses the published trips and pages, then puts a booking button on the ones that fit.
              </p>
            ) : null}
            {turns.map((turn, index) =>
              turn.role === "user" ? (
                <p key={index} className="break-words text-sm font-semibold text-ink">
                  {turn.text}
                </p>
              ) : (
                <div key={index} className="space-y-3">
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{turn.text}</p>
                  {turn.picks?.map((pick) => (
                    <article key={pick.id} className="rounded-2xl border border-line bg-paper p-3">
                      <Link href={pick.path} className="font-serif text-lg leading-tight text-forest hover:underline">
                        {pick.name}
                      </Link>
                      <p className="mt-1 text-xs uppercase tracking-[0.12em] text-muted">{pick.detail}</p>
                      <p className="mt-2 text-sm leading-relaxed">{pick.why}</p>
                      <p className="mt-2 font-serif text-2xl text-forest">
                        {pick.price} <span className="font-sans text-xs text-muted">{pick.priceNote}</span>
                      </p>
                      {pick.xolaOptions?.length ? (
                        <div className="mt-3 grid gap-2">
                          {pick.xolaOptions.slice(0, 3).map((option) => (
                            <XolaBook
                              key={option.id}
                              experienceId={option.id}
                              seller={seller}
                              label={`${pick.bookLabel} · ${option.label}`}
                              className="flex w-full items-center justify-center rounded-full bg-gold px-3 py-2 text-sm font-semibold text-ink hover:bg-[#efb43a]"
                            />
                          ))}
                        </div>
                      ) : pick.xolaId ? (
                        <XolaBook
                          experienceId={pick.xolaId}
                          seller={seller}
                          label={pick.bookLabel}
                          className="mt-3 flex w-full items-center justify-center rounded-full bg-gold px-3 py-2 text-sm font-semibold text-ink hover:bg-[#efb43a]"
                        />
                      ) : (
                        <Link href={pick.requestHref} className="mt-3 flex items-center justify-center rounded-full bg-gold px-3 py-2 text-sm font-semibold text-ink hover:bg-[#efb43a]">
                          {pick.bookLabel}
                        </Link>
                      )}
                    </article>
                  ))}
                </div>
              ),
            )}
            {pending ? <p className="text-sm text-muted">Reading the catalog…</p> : null}
            {error ? <p className="text-sm text-clay">{error}</p> : null}
          </div>
          <form
            className="grid gap-2 border-t border-line p-3"
            onSubmit={(event) => {
              event.preventDefault();
              void ask(prompt);
            }}
          >
            {showNotes ? (
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={4}
                placeholder="Paste the notes to summarize"
                className="w-full resize-none rounded-2xl border border-line bg-paper px-3 py-2 text-sm"
              />
            ) : null}
            <textarea
              ref={promptField}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={3}
              placeholder="Who is going, which park, and how many days?"
              className="max-h-60 w-full resize-none overflow-y-auto rounded-2xl border border-line bg-paper px-3 py-2 text-sm"
            />
            <button type="submit" disabled={pending || !prompt.trim()} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper disabled:opacity-50">
              {pending ? "Working…" : "Ask the guide"}
            </button>
            <a href={`tel:${phoneTel}`} className="text-center text-xs text-muted">
              Or call {phoneDisplay}
            </a>
          </form>
    </aside>
  );
}
