import { BlogBrowser } from "@/components/admin/blog-browser";
import { AdminHeading, Notice, primaryButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { listStudioBlog } from "@/lib/studio-blog";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Blog · Studio" };

export default async function BlogIndex({ searchParams }: { searchParams: Promise<{ removed?: string }> }) {
  await requireAdmin();
  const { removed } = await searchParams;
  const posts = listStudioBlog();
  return (
    <div>
      <AdminHeading title="Blog">
        <Link href="/admin/blog/new/" className={primaryButton}>
          New post
        </Link>
      </AdminHeading>
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted">
        Every post already on the site is here, along with drafts started in the studio. Open one to edit the story. A new draft stays off the site until you publish it.
      </p>
      {removed ? <Notice>That post was deleted.</Notice> : null}
      {posts.length === 0 ? (
        <p className="text-sm text-muted">No posts yet.</p>
      ) : (
        <BlogBrowser posts={posts} />
      )}
    </div>
  );
}
