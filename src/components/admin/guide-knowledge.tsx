"use client";

import { fetchGuideLinkAction, saveGuideKnowledgeAction } from "@/app/admin/actions";
import { Tip } from "@/components/admin/tip";
import { DockSave, primaryButton, secondaryButton } from "@/components/admin/ui";
import type { KnowledgeRow, KnowledgeSource } from "@/lib/guide-types";
import { useMemo, useState } from "react";

export function GuideKnowledge({ rows, sources: initialSources }: { rows: KnowledgeRow[]; sources: KnowledgeSource[] }) {
  const [included, setIncluded] = useState(() => new Set(rows.filter((row) => row.included).map((row) => row.path)));
  const [sources, setSources] = useState(initialSources);
  const [query, setQuery] = useState("");
  const [docTitle, setDocTitle] = useState("");
  const [docBody, setDocBody] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState("");
  const [docError, setDocError] = useState("");
  const [fetching, setFetching] = useState(false);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) => `${row.title} ${row.path} ${row.kind}`.toLowerCase().includes(needle));
  }, [query, rows]);

  function toggle(path: string) {
    setIncluded((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function setVisible(on: boolean) {
    setIncluded((current) => {
      const next = new Set(current);
      for (const row of visible) {
        if (on) next.add(row.path);
        else next.delete(row.path);
      }
      return next;
    });
  }

  function addDocument() {
    const title = docTitle.trim();
    const body = docBody.trim();
    if (!title || !body) {
      setDocError("Add a title and the text the guide should know.");
      return;
    }
    if (sources.length >= 40) {
      setDocError("Remove a document or link before adding another. The guide keeps up to 40.");
      return;
    }
    setSources((current) => [...current, { id: crypto.randomUUID(), kind: "document", title: title.slice(0, 180), url: "", body: body.slice(0, 20000), included: true }]);
    setDocTitle("");
    setDocBody("");
    setDocError("");
  }

  async function addLink() {
    setLinkError("");
    if (sources.length >= 40) {
      setLinkError("Remove a document or link before adding another. The guide keeps up to 40.");
      return;
    }
    setFetching(true);
    const result = await fetchGuideLinkAction(linkUrl);
    setFetching(false);
    if ("error" in result) {
      setLinkError(result.error ?? "That link could not be read.");
      return;
    }
    setSources((current) => [...current, { id: crypto.randomUUID(), kind: "link", title: result.title, url: result.url, body: result.body, included: true }]);
    setLinkUrl("");
  }

  return (
    <form action={saveGuideKnowledgeAction} className="grid gap-4 pb-24">
      {[...included].map((path) => (
        <input key={path} type="hidden" name="include" value={path} />
      ))}
      {sources.map((source) => (
        <span key={source.id}>
          <input type="hidden" name="sourceId" value={source.id} />
          <input type="hidden" name={`kind-${source.id}`} value={source.kind} />
          <input type="hidden" name={`title-${source.id}`} value={source.title} />
          <input type="hidden" name={`url-${source.id}`} value={source.url} />
          <input type="hidden" name={`body-${source.id}`} value={source.body} />
          {source.included ? <input type="hidden" name="sourceOn" value={source.id} /> : null}
        </span>
      ))}

      <section className="overflow-hidden rounded-3xl border border-line bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 className="font-serif text-2xl tracking-tight text-forest">Documents and links</h2>
          <button type="submit" className={primaryButton}>
            Save knowledge
          </button>
        </div>
        <div className="grid gap-4 px-4 py-4 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold">Add a document</h3>
            <label className="mt-2 block text-sm">
              Title
              <input value={docTitle} onChange={(event) => setDocTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-line bg-paper px-2 py-1.5" />
            </label>
            <label className="mt-2 block text-sm">
              Text
              <textarea value={docBody} onChange={(event) => setDocBody(event.target.value)} rows={5} className="mt-1 w-full rounded-xl border border-line bg-paper px-2 py-1.5" />
            </label>
            {docError ? <p className="mt-2 text-sm text-clay">{docError}</p> : null}
            <button type="button" onClick={addDocument} className={`${secondaryButton} mt-3`}>
              Add document
            </button>
          </div>
          <div>
            <h3 className="text-sm font-semibold">
              Add a link
              <Tip text="The page is read once and saved here. The guide does not visit it again on each question." />
            </h3>
            <label className="mt-2 block text-sm">
              Address
              <input value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="https://" className="mt-1 w-full rounded-xl border border-line bg-paper px-2 py-1.5" />
            </label>
            {linkError ? <p className="mt-2 text-sm text-clay">{linkError}</p> : null}
            <button type="button" onClick={addLink} disabled={fetching} className={`${secondaryButton} mt-3`}>
              {fetching ? "Reading…" : "Add link"}
            </button>
          </div>
        </div>
        {sources.length ? (
          <ul className="border-t border-line">
            {sources.map((source) => (
              <li key={source.id} className="grid gap-2 border-b border-line px-4 py-3 last:border-b-0">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={source.included}
                      onChange={() => setSources((current) => current.map((item) => (item.id === source.id ? { ...item, included: !item.included } : item)))}
                    />
                    Use
                  </label>
                  <span className="rounded-full bg-paper px-2 py-0.5 text-xs uppercase tracking-wide text-muted">{source.kind}</span>
                  {source.url ? (
                    <a href={source.url} className="truncate text-sm text-pine underline-offset-2 hover:underline" target="_blank" rel="noreferrer">
                      {source.url}
                    </a>
                  ) : null}
                  <button type="button" onClick={() => setSources((current) => current.filter((item) => item.id !== source.id))} className="ml-auto text-sm text-clay">
                    Remove
                  </button>
                </div>
                <label className="block text-sm">
                  Title
                  <input
                    value={source.title}
                    onChange={(event) => setSources((current) => current.map((item) => (item.id === source.id ? { ...item, title: event.target.value } : item)))}
                    className="mt-1 w-full rounded-xl border border-line bg-paper px-2 py-1.5"
                  />
                </label>
                <label className="block text-sm">
                  Text the guide can retrieve
                  <textarea
                    value={source.body}
                    onChange={(event) => setSources((current) => current.map((item) => (item.id === source.id ? { ...item, body: event.target.value } : item)))}
                    rows={4}
                    className="mt-1 w-full rounded-xl border border-line bg-paper px-2 py-1.5"
                  />
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-t border-line px-4 py-3 text-sm text-muted">No extra documents or links yet.</p>
        )}
      </section>

      <section className="overflow-hidden rounded-3xl border border-line bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 className="font-serif text-2xl tracking-tight text-forest">
            Site content
            <Tip text="Site pages below are included until you uncheck them." />
          </h2>
          <p className="text-sm text-muted">
            {included.size} of {rows.length} included
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pages and trips"
            className="w-full max-w-sm rounded-xl border border-line bg-paper px-2 py-1.5 text-sm"
          />
          <button type="button" onClick={() => setVisible(true)} className={secondaryButton}>
            Include shown
          </button>
          <button type="button" onClick={() => setVisible(false)} className={secondaryButton}>
            Exclude shown
          </button>
        </div>
        <ul className="max-h-[32rem] overflow-auto">
          {visible.map((row) => (
            <li key={row.path} className="flex items-start gap-3 border-b border-line px-4 py-2 last:border-b-0">
              <input type="checkbox" className="mt-1" checked={included.has(row.path)} onChange={() => toggle(row.path)} aria-label={`Include ${row.title}`} />
              <div className="min-w-0">
                <p className="text-sm">
                  {row.title} <span className="text-muted">· {row.kind}</span>
                  {row.off ? <span className="text-muted"> · Off the site</span> : null}
                </p>
                <p className="truncate text-xs text-muted">{row.path}/</p>
              </div>
            </li>
          ))}
          {visible.length === 0 ? <li className="px-4 py-3 text-sm text-muted">Nothing matches that search.</li> : null}
        </ul>
      </section>
      <DockSave always>
        <span className="mr-auto text-sm text-muted">{included.size} of {rows.length} pages and trips included</span>
        <button type="submit" className={primaryButton}>
          Save knowledge
        </button>
      </DockSave>
    </form>
  );
}
