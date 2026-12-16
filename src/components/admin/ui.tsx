import { Tip } from "@/components/admin/tip";
import type { ReactNode } from "react";

export function AdminHeading({ title, tip, children }: { title: string; tip?: string; children?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
      <h1 className="font-serif text-4xl tracking-tight text-forest">
        {title}
        {tip ? <Tip text={tip} /> : null}
      </h1>
      {children}
    </div>
  );
}

export function Notice({ children, tone = "ok" }: { children: ReactNode; tone?: "ok" | "warn" }) {
  const toneClass = tone === "ok" ? "border-pine/20 bg-sage text-forest" : "border-gold/40 bg-[#f8f1df] text-gold-deep";
  return <p className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${toneClass}`}>{children}</p>;
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p className="mb-4 rounded-2xl border border-clay/30 bg-[#f8efe9] px-4 py-3 text-sm text-clay">{children}</p>;
}

export const primaryButton = "inline-flex items-center justify-center rounded-full bg-forest px-4 py-2 text-sm text-paper hover:bg-pine disabled:opacity-60";
export const secondaryButton = "inline-flex items-center justify-center rounded-full border border-line bg-card px-4 py-2 text-sm text-forest hover:bg-sage disabled:opacity-60";
export const dangerButton = "inline-flex items-center justify-center rounded-full border border-clay/40 bg-card px-4 py-2 text-sm text-clay hover:bg-[#f8efe9] disabled:opacity-60";
export const fieldClass = "mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-pine";
export const titleField = "w-full bg-transparent font-serif text-4xl tracking-tight text-forest outline-none placeholder:text-muted/50";
export const panelClass = "overflow-hidden rounded-3xl border border-line bg-card";
/** Right-hand editor column. Sits in the page grid so both columns share one scroll. */
export const editorRail = "grid gap-4";
export const editorAside = `${editorRail} lg:w-[280px]`;
export const editorAside300 = `${editorRail} lg:w-[300px]`;
export const editorAside320 = `${editorRail} lg:w-[320px]`;
export const panelHeading = "px-5 pt-4 font-serif text-2xl tracking-tight text-forest";
export const panelBody = "grid gap-3 px-5 pb-5 pt-3";
export const hintClass = "mt-1 block text-xs leading-relaxed text-muted";
export const linkClass = "text-pine underline-offset-2 hover:underline";
export const ledeClass = "mb-5 max-w-2xl text-sm leading-relaxed text-muted";
export const backLink = "mb-4 inline-flex text-sm text-pine underline-offset-2 hover:underline";
export const filterLabel = "mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-moss";
export const searchField = "w-full rounded-full border border-line bg-paper px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-pine";

export function choiceClass(active: boolean) {
  return `block w-full rounded-full px-3 py-1.5 text-left text-sm ${active ? "bg-sage font-medium text-forest" : "text-ink hover:bg-paper"}`;
}

export function DockSave({ children, always = false }: { children: ReactNode; always?: boolean }) {
  return (
    <div className={`fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur lg:left-60 ${always ? "" : "lg:hidden"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-end gap-3">{children}</div>
    </div>
  );
}
