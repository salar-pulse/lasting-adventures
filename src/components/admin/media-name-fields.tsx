"use client";

import { PARKS, normalizePark } from "@/lib/media-name";

export type MediaNameDraft = {
  park: string;
  custom: string;
  useCustom: boolean;
  date: string;
  code: string;
  title: string;
};

export function resolvedPark(draft: MediaNameDraft) {
  return normalizePark(draft.useCustom ? draft.custom : draft.park);
}

const control = "w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-pine";

export function MediaNameFields({ draft, onChange }: { draft: MediaNameDraft; onChange: (draft: MediaNameDraft) => void }) {
  return (
    <div className="grid gap-2">
      <input type="hidden" name="park" value={resolvedPark(draft)} />
      <label className="grid gap-1 text-xs text-muted">
        Park
        <select
          value={draft.useCustom ? "__other" : draft.park}
          onChange={(event) => {
            const next = event.target.value;
            if (next === "__other") onChange({ ...draft, useCustom: true });
            else onChange({ ...draft, useCustom: false, park: next });
          }}
          className={control}
        >
          {PARKS.map((park) => (
            <option key={park.code} value={park.code}>
              {park.code} · {park.name}
            </option>
          ))}
          <option value="__other">Other four-letter code</option>
        </select>
      </label>
      {draft.useCustom ? (
        <input
          value={draft.custom}
          onChange={(event) => onChange({ ...draft, custom: event.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4) })}
          placeholder="FOUR"
          maxLength={4}
          aria-label="Other park code"
          spellCheck={false}
          className={control}
        />
      ) : null}
      <label className="grid gap-1 text-xs text-muted">
        Date
        <input type="date" name="date" required value={draft.date} onChange={(event) => onChange({ ...draft, date: event.target.value })} className={control} />
      </label>
      <label className="grid gap-1 text-xs text-muted">
        Trip code
        <input
          name="code"
          required
          value={draft.code}
          onChange={(event) => onChange({ ...draft, code: event.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4) })}
          placeholder="YHCA"
          maxLength={4}
          spellCheck={false}
          className={`${control} uppercase`}
        />
      </label>
      <label className="grid gap-1 text-xs text-muted">
        Title
        <input
          name="title"
          required
          value={draft.title}
          onChange={(event) => onChange({ ...draft, title: event.target.value })}
          placeholder="Group with bones"
          maxLength={80}
          className={control}
        />
      </label>
    </div>
  );
}
