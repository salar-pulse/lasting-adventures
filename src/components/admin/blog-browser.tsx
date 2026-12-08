"use client";

import { Status } from "@/components/admin/page-browser";
import { choiceClass, filterLabel, panelClass, searchField } from "@/components/admin/ui";
import type { StudioBlogStatus } from "@/lib/studio-nav";
import Link from "next/link";
import { useState, type ReactNode } from "react";

type Post = {
  slug: string;
  title: string;
  path: string;
  status: StudioBlogStatus;
};

export function BlogBrowser({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | StudioBlogStatus>("all");
  const needle = query.trim().toLowerCase();
  const published = posts.filter((post) => post.status === "published").length;
  const drafts = posts.filter((post) => post.status === "draft").length;
  const hidden = posts.filter((post) => post.status === "hidden").length;
  const visible = posts.filter((post) => {
    if (status !== "all" && post.status !== status) return false;
    if (!needle) return true;
    return `${post.title} ${post.slug} ${post.path}`.toLowerCase().includes(needle);
  });

  return (
    <div className="grid items-start gap-5 md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className={`${panelClass} md:sticky md:top-4 lg:top-16`}>
        <section className="border-b border-line p-4">
          <h2 className={filterLabel}>Find</h2>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search posts" className={searchField} />
        </section>
        <section className="p-4">
          <h2 className={filterLabel}>Status</h2>
          <Choice active={status === "all"} onClick={() => setStatus("all")}>
            All posts ({posts.length})
          </Choice>
          <Choice active={status === "published"} onClick={() => setStatus("published")}>
            On the site ({published})
          </Choice>
          <Choice active={status === "draft"} onClick={() => setStatus("draft")}>
            Drafts ({drafts})
          </Choice>
          <Choice active={status === "hidden"} onClick={() => setStatus("hidden")}>
            Hidden ({hidden})
          </Choice>
        </section>
      </aside>
      <div>
        <p className="mb-3 text-sm text-muted">
          {visible.length} {visible.length === 1 ? "post" : "posts"}
        </p>
        {visible.length === 0 ? (
          <p className={`${panelClass} px-5 py-8 text-sm text-muted`}>Nothing matches. Try another filter or a shorter search.</p>
        ) : (
          <ul className={`${panelClass} divide-y divide-line`}>
            {visible.map((post) => (
              <li key={post.slug}>
                <Link href={`/admin/blog/${post.slug}/`} className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-paper">
                  <span className="min-w-0">
                    <span className="block font-serif text-xl tracking-tight text-forest">{post.title}</span>
                    <span className="mt-1 block truncate text-sm text-muted">{post.path}/</span>
                  </span>
                  <Status on={post.status === "published"} onLabel="On the site" offLabel={post.status === "draft" ? "Draft" : "Hidden"} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={choiceClass(active)}>
      {children}
    </button>
  );
}
