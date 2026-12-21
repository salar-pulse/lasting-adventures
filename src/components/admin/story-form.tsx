"use client";

import { deleteBlogAction } from "@/app/admin/blog/actions";
import { saveStoryAction, type FormState } from "@/app/admin/actions";
import { LandingEditor } from "@/components/admin/landing-editor";
import { SecondaryEditor } from "@/components/admin/secondary-editor";
import { PageActions } from "@/components/admin/page-actions";
import { FeaturedImageFields } from "@/components/admin/featured-image-fields";
import { SearchExtras } from "@/components/admin/search-fields";
import { TripSections } from "@/components/admin/trip-sections";
import { Tip } from "@/components/admin/tip";
import { DockSave, ErrorNote, dangerButton, editorAside, fieldClass, hintClass, linkClass, panelBody, panelClass, panelHeading, primaryButton, titleField } from "@/components/admin/ui";
import { publicPath, studioEditHref } from "@/lib/studio-nav";
import type { JournalByline, StudioPage } from "@/lib/studio-pages";
import type { AlertOption } from "@/lib/alerts";
import type { LandingDef } from "@/lib/landing-types";
import type { SecondaryDef } from "@/lib/secondary-types";
import type { SiteFaq } from "@/lib/site-faqs";
import type { TripLayout } from "@/lib/trip-layout";
import Link from "next/link";
import { useActionState } from "react";

export function StoryForm({
  page,
  media,
  layout,
  journal,
  status,
  addressLocked,
  canDelete,
  deleteSlug,
  byline = null,
  faqCatalog = [],
  alerts = [],
  landingLook = null,
  landing = null,
  secondary = null,
  catalogLocked = false,
}: {
  page: StudioPage;
  media: { name: string; url: string }[];
  layout: TripLayout;
  journal: boolean;
  status: "draft" | "published";
  addressLocked: boolean;
  canDelete: boolean;
  deleteSlug: string;
  byline?: JournalByline | null;
  faqCatalog?: SiteFaq[];
  alerts?: AlertOption[];
  landingLook?: { overlayColor: string; overlayOpacity: number } | null;
  landing?: LandingDef | null;
  secondary?: SecondaryDef | null;
  catalogLocked?: boolean;
}) {
  const [state, action, pending] = useActionState(saveStoryAction, {} as FormState);
  const back = page.path === "/" ? "/admin/" : journal ? "/admin/blog/" : "/admin/pages/";
  const backLabel = page.path === "/" ? "Studio" : journal ? "Blog" : "Pages";
  return (
    <>
    <form action={action} className="grid items-start gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_280px] lg:pb-0">
      <input type="hidden" name="current" value={page.path} />
      {journal ? <input type="hidden" name="kicker" value={page.kicker} /> : null}
      <div>
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        <nav aria-label="Page" className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          <Link href={back} className={linkClass}>
            {backLabel}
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
        {secondary && landingLook ? (
          <SecondaryEditor initial={secondary} overlayColor={landingLook.overlayColor} overlayOpacity={landingLook.overlayOpacity} media={media} catalogLocked={catalogLocked} alerts={alerts} />
        ) : landing && landingLook ? (
          <LandingEditor initial={landing} overlayColor={landingLook.overlayColor} overlayOpacity={landingLook.overlayOpacity} media={media} catalogLocked={catalogLocked} alerts={alerts} />
        ) : (
          <TripSections initial={layout} media={media} showMeeting={false} variant={journal ? "journal" : "trip"} faqCatalog={faqCatalog} alerts={alerts} />
        )}
      </div>
      <aside className={editorAside}>
        <section className={panelClass}>
          <h2 className={panelHeading}>
            On the site
            <Tip text={secondary ? "The sections on the left are the secondary layout. Hide a section to take it off the page." : landing ? "The sections on the left are the landing layout. Hide a section to take it off the page." : "The sections on the left are the story. Hide a section to take it off the page, or remove it."} />
          </h2>
          <div className={`${panelBody} text-sm`}>
            {journal ? (
              <label className="block text-sm">
                <span>Status</span>
                <select name="status" defaultValue={status} className={fieldClass}>
                  <option value="draft">Draft, hidden from the site</option>
                  <option value="published">Published</option>
                </select>
              </label>
            ) : (
              <p>
                Status: <strong>{page.removed ? "Off the site" : "On the site"}</strong>
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={pending} className={primaryButton}>
                {pending ? "Saving…" : "Save"}
              </button>
              <Link href={publicPath(page.path)} className={linkClass}>
                View on site
              </Link>
              {canDelete ? (
                <button
                  type="submit"
                  form="delete-story"
                  className={dangerButton}
                  onClick={(event) => {
                    if (!window.confirm(`Delete “${page.title}”? It leaves the site and the sitemap.`)) event.preventDefault();
                  }}
                >
                  Delete
                </button>
              ) : null}
            </div>
            {journal || page.path === "/" ? null : (
              <PageActions path={page.path} created={page.created} removed={page.removed} returnTo={studioEditHref(page.path)} />
            )}
          </div>
        </section>
        {journal ? (
          <section className={panelClass}>
            <h2 className={panelHeading}>
              Featured image
              <Tip text="The picture on the blog list. Change it, pick another from Pictures, or remove it." />
            </h2>
            <div className={panelBody}>
              <FeaturedImageFields media={media} image={page.shareImage} imageAlt={page.shareImageAlt} />
            </div>
          </section>
        ) : null}
        {journal ? (
          <section className={panelClass}>
            <h2 className={panelHeading}>Post</h2>
            <div className={panelBody}>
              <label className="block text-sm">
                <span>Author</span>
                <input name="author" defaultValue={byline?.author ?? ""} placeholder="Kara" className={fieldClass} />
              </label>
              <label className="block text-sm">
                <span>
                  Tags
                  <Tip text="Separate topics with commas. They show on the post." />
                </span>
                <input name="tags" defaultValue={byline?.tags ?? ""} placeholder="Sequoias, Yosemite" className={fieldClass} />
              </label>
              <label className="block text-sm">
                <span>Categories</span>
                <input name="categories" defaultValue={byline?.categories ?? ""} placeholder="Backpacking, Summer Camp" className={fieldClass} />
              </label>
              <label className="block text-sm">
                <span>Published</span>
                <input name="publishedAt" type="date" defaultValue={byline?.publishedAt ?? ""} className={fieldClass} />
                {byline?.modifiedAt && byline.modifiedAt !== byline.publishedAt ? <span className={hintClass}>Last updated {byline.modifiedAt}.</span> : null}
              </label>
            </div>
          </section>
        ) : null}
        <section className={panelClass}>
          <h2 className={panelHeading}>Address</h2>
          <div className={panelBody}>
            <label className="block text-sm">
              <span>
                Address on the site
                <Tip
                  text={
                    addressLocked
                      ? "This address stays put. The story and the search fields can still be changed."
                      : journal
                        ? "Keep it under /blog/. Changing it sends the old address to the new one."
                        : "Changing it sends the old address to the new one."
                  }
                />
              </span>
              <input name="path" defaultValue={page.path} required readOnly={addressLocked} className={fieldClass} />
            </label>
          </div>
        </section>
        <section className={panelClass}>
          <h2 className={panelHeading}>Search</h2>
          <div className={panelBody}>
            {journal ? null : (
              <label className="block text-sm">
                <span>
                  Label above the title
                  <Tip text="Optional. Small text over the page title, such as Journal." />
                </span>
                <input name="kicker" defaultValue={page.kicker} className={fieldClass} />
              </label>
            )}
            <label className="block text-sm">
              <span>Search title</span>
              <input name="seoTitle" defaultValue={page.seoTitle} required className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>
                Search description
                <Tip text="The short summary search engines show under the title." />
              </span>
              <textarea name="description" defaultValue={page.description} required rows={4} className={fieldClass} />
            </label>
            <SearchExtras
              indexed={page.indexed}
              shareImage={page.shareImage}
              shareImageAlt={page.shareImageAlt}
              keywords={page.keywords}
              llmSummary={page.llmSummary}
              showImage={!journal}
              showAlt={!journal}
            />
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
        <span className="mr-auto text-sm text-muted">{journal ? (status === "published" ? "Published" : "Draft") : page.removed ? "Off the site" : "On the site"}</span>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : "Save"}
        </button>
      </DockSave>
    </form>
    {canDelete ? (
      <form id="delete-story" action={deleteBlogAction}>
        <input type="hidden" name="slug" value={deleteSlug} />
      </form>
    ) : null}
    </>
  );
}
