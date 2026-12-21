"use client";

import { deleteBlogAction, saveBlogAction, type BlogFormState } from "@/app/admin/blog/actions";
import { BlogFaqPicker } from "@/components/admin/blog-faq-picker";
import { dangerButton, DockSave, ErrorNote, editorAside300, fieldClass, hintClass, linkClass, panelBody, panelClass, panelHeading, primaryButton, secondaryButton, titleField } from "@/components/admin/ui";
import { BlogComposer } from "@/components/admin/blog-composer";
import { FeaturedImageFields } from "@/components/admin/featured-image-fields";
import { Tip } from "@/components/admin/tip";
import { blogPath, type BlogDraft, type BlogFaq, type BlogPost } from "@/lib/blog-format";
import type { SiteFaq } from "@/lib/site-faqs";
import Link from "next/link";
import { useActionState, useRef, useState } from "react";

type MediaItem = { name: string; url: string };

export function BlogEditor({ post, media, faqCatalog }: { post: BlogPost | null; media: MediaItem[]; faqCatalog: SiteFaq[] }) {
  const [state, action, pending] = useActionState(saveBlogAction, {} as BlogFormState);
  const formRef = useRef<HTMLFormElement>(null);
  const published = post?.status === "published";
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [seoTitle, setSeoTitle] = useState(post?.seoTitle ?? "");
  const [description, setDescription] = useState(post?.description ?? "");
  const [keywords, setKeywords] = useState(post?.keywords.join(", ") ?? "");
  const [topic, setTopic] = useState(post?.topic ?? "");
  const [audience, setAudience] = useState("");
  const [notes, setNotes] = useState("");
  const [length, setLength] = useState("standard");
  const [summary, setSummary] = useState(post?.summary ?? "");
  const [facts, setFacts] = useState(post?.facts.join("\n") ?? "");
  const [faqs, setFaqs] = useState<BlogFaq[]>(post?.faqs ?? []);
  const [author, setAuthor] = useState(post?.author ?? "");
  const [tags, setTags] = useState(post?.tags?.join(", ") ?? "");
  const [categories, setCategories] = useState(post?.categories?.join(", ") ?? "");
  const [publishedOn, setPublishedOn] = useState(post?.publishedAt ?? "");
  const [html, setHtml] = useState(post?.html || "<p></p>");
  const [editorKey, setEditorKey] = useState(0);
  const [writing, setWriting] = useState<"draft" | "optimize" | "">("");
  const [message, setMessage] = useState("");

  function applyDraft(draft: BlogDraft, mode: "draft" | "optimize") {
    setTitle(draft.title);
    setSeoTitle(draft.seoTitle);
    setDescription(draft.description);
    setKeywords(draft.keywords.join(", "));
    setSummary(draft.summary);
    setFacts(draft.facts.join("\n"));
    setFaqs(draft.faqs);
    if (!topic) setTopic(draft.title);
    if (!published && (mode === "draft" || !slug)) setSlug(draft.slug);
    setHtml(draft.html);
    setEditorKey((value) => value + 1);
  }

  async function askWriter(mode: "draft" | "optimize") {
    setWriting(mode);
    setMessage("");
    const article = formRef.current ? String(new FormData(formRef.current).get("article") ?? html) : html;
    try {
      const response = await fetch("/admin/blog/generate/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, topic, keywords, audience, notes, length, title, html: article }),
      });
      const payload = (await response.json()) as BlogDraft & { error?: string };
      if (!response.ok || payload.error) {
        setMessage(payload.error ?? "The writer could not finish.");
        return;
      }
      applyDraft(payload, mode);
    } catch {
      setMessage("The writer could not finish.");
    } finally {
      setWriting("");
    }
  }

  return (
    <>
    <form ref={formRef} action={action} className="grid items-start gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_300px] lg:pb-0">
      <input type="hidden" name="current" value={post?.slug ?? ""} />
      <div>
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        {message ? <ErrorNote>{message}</ErrorNote> : null}
        <label className="block">
          <span className="sr-only">Title</span>
          <input name="title" required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Post title" className={titleField} />
        </label>
        <div className="mt-4">
          <BlogComposer key={editorKey} html={html} media={media} faqCatalog={faqCatalog} />
        </div>
        <section className={`${panelClass} mt-4`}>
          <h2 className={panelHeading}>On the live page</h2>
          <div className={panelBody}>
            <input type="hidden" name="faqs" value={JSON.stringify(faqs)} />
            <label className="block text-sm">
              <span>
                Short answer
                <Tip text="Shown at the top of the post, and quoted by search and answer engines." />
              </span>
              <textarea name="summary" value={summary} onChange={(event) => setSummary(event.target.value)} rows={3} placeholder="Two or three sentences that answer the topic first." className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>Key facts, one per line</span>
              <textarea name="facts" value={facts} onChange={(event) => setFacts(event.target.value)} rows={5} className={fieldClass} />
            </label>
            <div className="grid gap-3">
              <p className="text-sm">
                Questions at the end of the page
                <Tip text="Pick from the site FAQ list, or write a question that belongs only on this post. For questions inside the story, add a questions block above." />
              </p>
              <BlogFaqPicker catalog={faqCatalog} items={faqs} onChange={setFaqs} />
            </div>
          </div>
        </section>
      </div>
      <aside className={editorAside300}>
        <section className={panelClass}>
          <h2 className={panelHeading}>
            {published ? "On the site" : "Draft"}
            <Tip text={published ? "Published posts are on the blog, in the sitemap, and open to search." : "A draft stays off the site until you publish it."} />
          </h2>
          <div className={`${panelBody} text-sm`}>
            <div className="flex flex-wrap gap-2">
              {published ? (
                <>
                  <button type="submit" name="intent" value="publish" disabled={pending || writing !== ""} className={primaryButton}>
                    {pending ? "Saving…" : "Save"}
                  </button>
                  <button type="submit" name="intent" value="draft" disabled={pending || writing !== ""} className={secondaryButton}>
                    Unpublish
                  </button>
                </>
              ) : (
                <>
                  <button type="submit" name="intent" value="draft" disabled={pending || writing !== ""} className={secondaryButton}>
                    {pending ? "Saving…" : "Save draft"}
                  </button>
                  <button type="submit" name="intent" value="publish" disabled={pending || writing !== ""} className={primaryButton}>
                    Publish
                  </button>
                </>
              )}
            </div>
            {published && post ? (
              <Link href={`${blogPath(post.slug)}/`} className={linkClass}>
                View on site
              </Link>
            ) : null}
            {post ? (
              <button
                type="submit"
                form="delete-blog"
                className={dangerButton}
                onClick={(event) => {
                  if (!window.confirm(`Delete “${title || post.title}”? It leaves the site and the sitemap.`)) event.preventDefault();
                }}
              >
                Delete
              </button>
            ) : null}
          </div>
        </section>
        <section className={panelClass}>
          <h2 className={panelHeading}>
            Write
            <Tip text="Optimize refreshes the search title, description, summary, facts, and questions from the story. Publishing puts those on the live page." />
          </h2>
          <div className={panelBody}>
            <label className="block text-sm">
              <span>Topic</span>
              <input name="topic" value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Where to see sequoias in Yosemite" className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>Who it is for</span>
              <input value={audience} onChange={(event) => setAudience(event.target.value)} placeholder="First-time visitors" className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>Length</span>
              <select value={length} onChange={(event) => setLength(event.target.value)} className={fieldClass}>
                <option value="short">Short</option>
                <option value="standard">Standard</option>
                <option value="long">Long</option>
              </select>
            </label>
            <label className="block text-sm">
              <span>Notes for the writer</span>
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} placeholder="Groves to name, what to skip, a detail from the field." className={fieldClass} />
            </label>
            <button type="button" disabled={writing !== "" || topic.trim().length < 3} className={primaryButton} onClick={() => askWriter("draft")}>
              {writing === "draft" ? "Writing…" : "Write from this topic"}
            </button>
            <button type="button" disabled={writing !== ""} className={secondaryButton} onClick={() => askWriter("optimize")}>
              {writing === "optimize" ? "Optimizing…" : "Optimize for search"}
            </button>
          </div>
        </section>
        <section className={panelClass}>
          <h2 className={panelHeading}>
            Featured image
            <Tip text="The picture on the blog list. Choose one from Pictures, or paste an address." />
          </h2>
          <div className={panelBody}>
            <FeaturedImageFields media={media} image={post?.image} imageAlt={post?.imageAlt} />
          </div>
        </section>
        <section className={panelClass}>
          <h2 className={panelHeading}>Post</h2>
          <div className={panelBody}>
            <label className="block text-sm">
              <span>Author</span>
              <input name="author" value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Kara" className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>
                Tags
                <Tip text="Separate topics with commas. They show on the post." />
              </span>
              <input name="tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="Sequoias, Yosemite" className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>Categories</span>
              <input name="categories" value={categories} onChange={(event) => setCategories(event.target.value)} placeholder="Backpacking, Summer Camp" className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>Published</span>
              <input name="publishedAt" type="date" value={publishedOn} onChange={(event) => setPublishedOn(event.target.value)} className={fieldClass} />
            </label>
          </div>
        </section>
        <section className={panelClass}>
          <h2 className={panelHeading}>Search</h2>
          <div className={panelBody}>
            <label className="block text-sm">
              <span>Address</span>
              {published ? (
                <>
                  <input type="hidden" name="slug" value={slug} />
                  <span className="mt-1 block text-muted">{blogPath(slug)}/</span>
                </>
              ) : (
                <input
                  name="slug"
                  value={slug}
                  onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  placeholder="where-to-see-sequoias"
                  className={fieldClass}
                />
              )}
              {published ? null : <span className={hintClass}>{slug ? `${blogPath(slug)}/` : "/blog/your-address/"}</span>}
            </label>
            <label className="block text-sm">
              <span>Title in search results</span>
              <input name="seoTitle" value={seoTitle} onChange={(event) => setSeoTitle(event.target.value)} className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>
                Description
                <Tip text={`${description.length} characters. Snippets read best around 150.`} />
              </span>
              <textarea name="description" value={description} onChange={(event) => setDescription(event.target.value)} rows={4} className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span>
                Keywords
                <Tip text="Separate phrases with commas." />
              </span>
              <input name="keywords" value={keywords} onChange={(event) => setKeywords(event.target.value)} placeholder="sequoias in yosemite, mariposa grove" className={fieldClass} />
            </label>
          </div>
        </section>
      </aside>
      <DockSave>
        <span className="mr-auto text-sm text-muted">{published ? "On the site" : "Draft, off the site"}</span>
        {published ? (
          <>
            <button type="submit" name="intent" value="draft" disabled={pending || writing !== ""} className={secondaryButton}>
              Unpublish
            </button>
            <button type="submit" name="intent" value="publish" disabled={pending || writing !== ""} className={primaryButton}>
              {pending ? "Saving…" : "Save"}
            </button>
          </>
        ) : (
          <>
            <button type="submit" name="intent" value="draft" disabled={pending || writing !== ""} className={secondaryButton}>
              {pending ? "Saving…" : "Save draft"}
            </button>
            <button type="submit" name="intent" value="publish" disabled={pending || writing !== ""} className={primaryButton}>
              Publish
            </button>
          </>
        )}
      </DockSave>
    </form>
    {post ? (
      <form id="delete-blog" action={deleteBlogAction}>
        <input type="hidden" name="slug" value={post.slug} />
      </form>
    ) : null}
    </>
  );
}
