"use client";

import { normalizeBlockHtml, PieceEditor } from "@/components/admin/piece-editor";
import { Tip } from "@/components/admin/tip";
import { primaryButton, secondaryButton } from "@/components/admin/ui";
import { VisualEditor } from "@/components/admin/visual-editor";
import type { SiteFaq } from "@/lib/site-faqs";
import { useState } from "react";

type Mode = "blocks" | "write";

export function BlogComposer({ html, media, faqCatalog }: { html: string; media: { name: string; url: string }[]; faqCatalog: SiteFaq[] }) {
  const [mode, setMode] = useState<Mode>("blocks");
  const [value, setValue] = useState(html);
  const [key, setKey] = useState(0);

  function useBlocks(next: string) {
    const normalized = normalizeBlockHtml(next);
    setValue(normalized);
    setKey((current) => current + 1);
    setMode("blocks");
  }

  return (
    <div className="grid gap-3">
      <input type="hidden" name="article" value={value} />
      <EditorTabs
        mode={mode}
        onBlocks={() => (mode === "write" ? useBlocks(value) : undefined)}
        onWrite={() => {
          if (mode === "write") return;
          setKey((current) => current + 1);
          setMode("write");
        }}
      />
      {mode === "blocks" ? (
        <PieceEditor key={key} html={value} media={media} faqBlocks faqCatalog={faqCatalog} tips onChange={setValue} />
      ) : (
        <VisualEditor key={key} html={value} media={media} submit={false} onChange={setValue} onPasteCommit={useBlocks} />
      )}
    </div>
  );
}

export function EditorTabs({ mode, onBlocks, onWrite }: { mode: Mode; onBlocks: () => void; onWrite: () => void }) {
  return (
    <div className="grid gap-2">
      <div role="tablist" aria-label="Story editor" className="flex flex-wrap items-center gap-2">
        <button type="button" role="tab" aria-selected={mode === "blocks"} className={mode === "blocks" ? primaryButton : secondaryButton} onClick={onBlocks}>
          Content blocks
        </button>
        <button type="button" role="tab" aria-selected={mode === "write"} className={mode === "write" ? primaryButton : secondaryButton} onClick={onWrite}>
          Write
        </button>
        <Tip
          text={
            mode === "blocks"
              ? "Each block is a paragraph, heading, list, picture, video, or a set of questions."
              : "Paste a story here. The paste becomes content blocks, and an FAQ section becomes a questions block."
          }
        />
      </div>
    </div>
  );
}
