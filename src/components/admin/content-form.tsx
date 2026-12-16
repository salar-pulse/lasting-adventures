"use client";

import { saveContentAction, type FormState } from "@/app/admin/actions";
import { PageActions } from "@/components/admin/page-actions";
import { Tip } from "@/components/admin/tip";
import { DockSave, ErrorNote, editorAside, fieldClass, linkClass, panelBody, panelClass, panelHeading, primaryButton, titleField } from "@/components/admin/ui";
import { ArticleField } from "@/components/admin/piece-editor";
import { publicPath, studioEditHref } from "@/lib/studio-nav";
import type { StudioPage } from "@/lib/studio-pages";
import Link from "next/link";
import { useActionState } from "react";

export function ContentForm({ page, media }: { page: StudioPage; media: { name: string; url: string }[] }) {
  const [state, action, pending] = useActionState(saveContentAction, {} as FormState);
  return (
    <form action={action} className="grid items-start gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_280px] lg:pb-0">
      <input type="hidden" name="path" value={page.path} />
      <div>
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        <nav aria-label="Page" className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          <Link href={page.path === "/" ? "/admin/" : page.path.startsWith("/blog/") ? "/admin/blog/" : "/admin/pages/"} className={linkClass}>
            {page.path === "/" ? "Studio" : page.path.startsWith("/blog/") ? "Blog" : "Pages"}
          </Link>
          {page.parent ? (
            <>
              <span aria-hidden="true">/</span>
              <Link href={studioEditHref(page.parent.path)} className={linkClass}>
                {page.parent.title}
              </Link>
            </>
          ) : null}
        </nav>
        <label className="block">
          <span className="sr-only">Title</span>
          <input name="title" defaultValue={page.title} required placeholder="Page title" className={titleField} />
        </label>
        <div className="mt-4">
          <ArticleField html={page.visualHtml} media={media} />
        </div>
      </div>
      <aside className={editorAside}>
        <section className={panelClass}>
          <h2 className={panelHeading}>This page</h2>
          <div className={`${panelBody} text-sm`}>
            <p>
              Status: <strong>{page.removed ? "Off the site" : "On the site"}</strong>
            </p>
            <p className="text-muted">
              {page.kind} · {page.path === "/" ? "/" : `${page.path}/`}
            </p>
            {page.note ? <p className="text-muted">{page.note}</p> : null}
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={pending} className={primaryButton}>
                {pending ? "Saving…" : "Save"}
              </button>
              <Link href={publicPath(page.path)} className={linkClass}>
                View on site
              </Link>
            </div>
            {page.path === "/" ? null : (
              <PageActions path={page.path} created={page.created} removed={page.removed} returnTo={studioEditHref(page.path)} />
            )}
          </div>
        </section>
        <section className={panelClass}>
          <h2 className={panelHeading}>Details</h2>
          <div className={panelBody}>
            <label className="block text-sm">
              <span>Lives under</span>
              {page.parent ? (
                <Link href={studioEditHref(page.parent.path)} className={`mt-1 block ${linkClass}`}>
                  {page.parent.title}
                </Link>
              ) : (
                <span className="mt-1 block text-muted">Top level</span>
              )}
            </label>
            <label className="block text-sm">
              <span>
                Label above the title
                <Tip text="Optional. Small text over the page title, such as Journal." />
              </span>
              <input name="kicker" defaultValue={page.kicker} className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>Title in search results</span>
              <input name="seoTitle" defaultValue={page.seoTitle} required className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>
                Description
                <Tip text="The short summary used by search engines." />
              </span>
              <textarea name="description" defaultValue={page.description} required rows={4} className={fieldClass} />
            </label>
          </div>
        </section>
        {page.children.length > 0 ? (
          <section className={panelClass}>
            <h2 className={panelHeading}>Pages inside this one</h2>
            <ul className="grid gap-2 px-5 pb-5 pt-3 text-sm">
              {page.children.map((child) => (
                <li key={child.path}>
                  <Link href={studioEditHref(child.path)} className={linkClass}>
                    {child.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </aside>
      <DockSave>
        <span className="mr-auto text-sm text-muted">{page.removed ? "Off the site" : "On the site"}</span>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : "Save"}
        </button>
      </DockSave>
    </form>
  );
}
