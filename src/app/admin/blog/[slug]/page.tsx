import { StoryForm } from "@/components/admin/story-form";
import { Notice } from "@/components/admin/ui";
import { alertOptions } from "@/lib/alert-pages";
import { requireAdmin } from "@/lib/admin-auth";
import { blogPath } from "@/lib/blog-format";
import { listLibrary } from "@/lib/media";
import { listSiteFaqs } from "@/lib/site-faq-list";
import { storyEditor } from "@/lib/studio-pages";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const editor = storyEditor(blogPath(slug));
  return { title: editor ? `${editor.page.title} · Studio` : "Post · Studio" };
}

export default async function EditBlogPost({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const { saved } = await searchParams;
  const editor = storyEditor(blogPath(slug));
  if (!editor) notFound();
  return (
    <div>
      {editor.page.removed ? <Notice tone="warn">This post is off the site. Set it to Published to put it back.</Notice> : null}
      {saved ? <Notice>Post updated.</Notice> : null}
      <StoryForm
        page={editor.page}
        media={listLibrary()}
        layout={editor.layout}
        journal={editor.journal}
        status={editor.status}
        addressLocked={editor.addressLocked}
        canDelete={editor.canDelete}
        deleteSlug={editor.deleteSlug}
        byline={editor.byline}
        faqCatalog={listSiteFaqs()}
        alerts={alertOptions(editor.page.path)}
      />
    </div>
  );
}
