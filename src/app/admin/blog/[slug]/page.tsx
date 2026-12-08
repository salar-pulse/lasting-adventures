import { BlogEditor } from "@/components/admin/blog-editor";
import { ContentForm } from "@/components/admin/content-form";
import { Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { getBlogPost } from "@/lib/blog";
import { blogPath } from "@/lib/blog-format";
import { getLongformIndex } from "@/lib/cms";
import { listLibrary } from "@/lib/media";
import { studioPage } from "@/lib/studio-pages";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  const page = studioPage(blogPath(slug));
  const title = post?.title ?? page?.title;
  return { title: title ? `${title} · Studio` : "Post · Studio" };
}

export default async function EditBlogPost({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const { saved } = await searchParams;
  const path = blogPath(slug);
  const seeded = getLongformIndex().some((entry) => entry.path === path);
  const post = getBlogPost(slug);
  if (seeded) {
    const page = studioPage(path);
    if (!page) notFound();
    return (
      <div>
        {page.removed ? <Notice tone="warn">This post is off the site. Use Show again to put it back.</Notice> : null}
        {saved ? <Notice>Post updated.</Notice> : null}
        <ContentForm page={page} media={listLibrary()} />
      </div>
    );
  }
  if (!post) notFound();
  return (
    <div>
      {saved ? <Notice>{post.status === "published" ? "Saved. The live post uses the search title, summary, facts, and questions." : "Draft saved. It is off the site."}</Notice> : null}
      <BlogEditor post={post} media={listLibrary()} />
    </div>
  );
}
