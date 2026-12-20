"use client";

import { createPageAction, type FormState } from "@/app/admin/actions";
import { Tip } from "@/components/admin/tip";
import { DockSave, ErrorNote, editorAside, fieldClass, hintClass, panelBody, panelClass, panelHeading, primaryButton, titleField } from "@/components/admin/ui";
import { ArticleField } from "@/components/admin/piece-editor";
import { useActionState, useState } from "react";

export function NewPageForm({
  parents,
  media,
}: {
  parents: { path: string; title: string }[];
  media: { name: string; url: string }[];
}) {
  const [state, action, pending] = useActionState(createPageAction, {} as FormState);
  const [parent, setParent] = useState("");
  const [slug, setSlug] = useState("");
  const [template, setTemplate] = useState<"article" | "landing" | "secondary">("article");
  const address = `${parent}/${slug || "your-address"}/`;

  return (
    <form action={action} className="grid items-start gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_280px] lg:pb-0">
      <div>
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        <label className="block">
          <span className="sr-only">Title</span>
          <input name="title" required placeholder="Page title" className={titleField} />
        </label>
        <input type="hidden" name="template" value={template} />
        {template === "landing" ? (
          <p className="mt-4 rounded-3xl border border-line bg-card px-5 py-4 text-sm leading-relaxed text-ink">
            This page starts with the landing layout: a hero, a search, an intro, the parks, ways in, a trip list, and the nonprofit story. After you add it, the studio opens those sections.
          </p>
        ) : template === "secondary" ? (
          <p className="mt-4 rounded-3xl border border-line bg-card px-5 py-4 text-sm leading-relaxed text-ink">
            This page starts with the secondary layout: a hero, facts, notes, ways in, a trip list, reasons, questions, and the story. After you add it, the studio opens those sections.
          </p>
        ) : (
          <div className="mt-4">
            <ArticleField html="<p></p>" media={media} />
          </div>
        )}
      </div>
      <aside className={editorAside}>
        <section className={panelClass}>
          <h2 className={panelHeading}>On the site</h2>
          <div className={`${panelBody} text-sm`}>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="sitemap" value="1" defaultChecked />
              Include in the sitemap
            </label>
            <button type="submit" disabled={pending} className={primaryButton}>
              {pending ? "Saving…" : "Add this page"}
            </button>
          </div>
        </section>
        <section className={panelClass}>
          <h2 className={panelHeading}>Where it lives</h2>
          <div className={panelBody}>
            <label className="block text-sm">
              <span>
                Template
                <Tip text="A story page is a title and the writing. A landing page is the second-level homepage. A secondary page is the visual topic layout, between a landing page and a trip page." />
              </span>
              <select
                value={template}
                onChange={(event) => setTemplate(event.target.value === "landing" ? "landing" : event.target.value === "secondary" ? "secondary" : "article")}
                className={fieldClass}
              >
                <option value="article">Story page</option>
                <option value="landing">Landing page</option>
                <option value="secondary">Secondary page</option>
              </select>
            </label>
            <label className="block text-sm">
              <span>Lives under</span>
              <select name="parent" value={parent} onChange={(event) => setParent(event.target.value)} className={fieldClass}>
                <option value="">Top level</option>
                {parents.map((item) => (
                  <option key={item.path} value={item.path}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span>Address</span>
              <input
                name="slug"
                required
                value={slug}
                onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                placeholder="your-address"
                className={fieldClass}
              />
              <span className={hintClass}>{address}</span>
            </label>
            <label className="block text-sm">
              <span>
                Description
                <Tip text="The short summary used by search engines." />
              </span>
              <textarea name="description" required rows={4} className={fieldClass} />
            </label>
          </div>
        </section>
      </aside>
      <DockSave>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : "Add this page"}
        </button>
      </DockSave>
    </form>
  );
}
