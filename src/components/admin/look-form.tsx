"use client";

import { saveThemeAction, type FormState } from "@/app/admin/actions";
import { Tip } from "@/components/admin/tip";
import { DockSave, ErrorNote, editorRail, primaryButton, secondaryButton } from "@/components/admin/ui";
import { bodyFonts, bodySizes, colorTokens, defaultTheme, headingFonts, headingScales, themeVars, type Theme } from "@/lib/theme";
import { useActionState, useState, type CSSProperties } from "react";

export function LookForm({ theme }: { theme: Theme }) {
  const [state, action, pending] = useActionState(saveThemeAction, {} as FormState);
  const [draft, setDraft] = useState(theme);

  function setColor(id: (typeof colorTokens)[number]["id"], value: string) {
    setDraft((current) => ({ ...current, colors: { ...current.colors, [id]: value } }));
  }

  return (
    <form action={action} className="grid items-start gap-8 pb-24 lg:grid-cols-[minmax(0,1fr)_320px] lg:pb-0">
      <div>
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        <section>
          <h2 className="font-serif text-2xl tracking-tight text-forest">
            Colors
            <Tip text="These colors are the site. Headings, buttons, the header, cards, and page backgrounds all read from this list." />
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {colorTokens.map((token) => (
              <label key={token.id} className="flex items-center gap-3 rounded-2xl border border-line bg-card px-3 py-2">
                <input
                  type="color"
                  aria-label={token.label}
                  value={/^#[0-9a-fA-F]{6}$/.test(draft.colors[token.id]) ? draft.colors[token.id] : "#000000"}
                  onChange={(event) => setColor(token.id, event.target.value)}
                  className="h-10 w-10 shrink-0 cursor-pointer rounded-full border border-line bg-transparent p-0.5"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-forest">
                    {token.label}
                    <Tip text={token.hint} />
                  </span>
                </span>
                <input
                  name={`color-${token.id}`}
                  value={draft.colors[token.id]}
                  onChange={(event) => setColor(token.id, event.target.value)}
                  spellCheck={false}
                  className="ml-auto w-24 rounded-lg border border-line bg-paper px-2 py-1 text-right font-mono text-xs text-ink"
                />
              </label>
            ))}
          </div>
        </section>
        <section className="mt-8">
          <h2 className="font-serif text-2xl tracking-tight text-forest">
            Fonts
            <Tip text="Body is the reading text. Headings are titles. The choice applies on every page." />
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span>Body</span>
              <select
                name="bodyFont"
                value={draft.bodyFont}
                onChange={(event) => setDraft((current) => ({ ...current, bodyFont: event.target.value as Theme["bodyFont"] }))}
                className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm"
              >
                {bodyFonts.map((font) => (
                  <option key={font.id} value={font.id}>
                    {font.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span>Headings</span>
              <select
                name="headingFont"
                value={draft.headingFont}
                onChange={(event) => setDraft((current) => ({ ...current, headingFont: event.target.value as Theme["headingFont"] }))}
                className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm"
              >
                {headingFonts.map((font) => (
                  <option key={font.id} value={font.id}>
                    {font.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>
        <section className="mt-8">
          <h2 className="font-serif text-2xl tracking-tight text-forest">
            Sizes
            <Tip text="Text size scales the whole site. Heading size scales titles on top of that." />
          </h2>
          <fieldset className="mt-4">
            <legend className="text-sm">Text size</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {bodySizes.map((size) => (
                <label key={size.id} className={`cursor-pointer rounded-full px-3 py-1.5 text-sm ${draft.bodySize === size.id ? "bg-forest text-paper" : "border border-line bg-card text-forest"}`}>
                  <input
                    type="radio"
                    name="bodySize"
                    value={size.id}
                    checked={draft.bodySize === size.id}
                    onChange={() => setDraft((current) => ({ ...current, bodySize: size.id }))}
                    className="sr-only"
                  />
                  {size.label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-4">
            <legend className="text-sm">Heading size</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {headingScales.map((scale) => (
                <label key={scale.id} className={`cursor-pointer rounded-full px-3 py-1.5 text-sm ${draft.headingScale === scale.id ? "bg-forest text-paper" : "border border-line bg-card text-forest"}`}>
                  <input
                    type="radio"
                    name="headingScale"
                    value={scale.id}
                    checked={draft.headingScale === scale.id}
                    onChange={() => setDraft((current) => ({ ...current, headingScale: scale.id }))}
                    className="sr-only"
                  />
                  {scale.label}
                </label>
              ))}
            </div>
          </fieldset>
        </section>
      </div>
      <aside className={`${editorRail} lg:w-[320px]`}>
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-moss">Preview</p>
        <div className="overflow-hidden rounded-3xl border border-line">
          <div style={previewStyle(draft)}>
            <div className="bg-forest px-5 py-4 text-paper">
              <p className="font-serif text-2xl tracking-tight">Lasting Adventures</p>
              <p className="mt-1 text-sm text-gold">Come explore the West with us</p>
            </div>
            <div className="bg-paper px-5 py-5">
              <h3 className="font-serif text-3xl tracking-tight text-forest">Find a guided trip.</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink">Backpacking, day hikes, and youth camps in five national parks. This sample uses the colors and type you have selected.</p>
              <p className="mt-2 text-sm text-muted">Secondary text stays quieter than the story.</p>
              <p className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-forest px-4 py-2 text-sm text-paper">Book a trip</span>
                <span className="rounded-full border border-line bg-card px-4 py-2 text-sm text-pine">See the parks</span>
              </p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" name="intent" value="save" disabled={pending} className={primaryButton}>
            {pending ? "Saving…" : "Save"}
          </button>
          <button type="submit" name="intent" value="restore" disabled={pending} className={secondaryButton} onClick={() => setDraft(defaultTheme)}>
            Restore the original look
          </button>
        </div>
        <DockSave>
          <button type="submit" name="intent" value="save" disabled={pending} className={primaryButton}>
            {pending ? "Saving…" : "Save"}
          </button>
        </DockSave>
      </aside>
    </form>
  );
}

function previewStyle(theme: Theme): CSSProperties {
  return { ...themeVars(theme), fontSize: `${theme.bodySize}px` };
}
