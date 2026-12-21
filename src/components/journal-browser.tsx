"use client";

import { Photo } from "@/components/photo";
import { formatJournalDate } from "@/lib/format";
import Link from "next/link";
import { useMemo, useState } from "react";

type Post = {
  path: string;
  title: string;
  description: string;
  publishedAt?: string;
  author?: string;
  tags?: string[];
  image: string | null;
};

const parks = ["Yosemite", "Olympic", "Sequoia", "Joshua Tree", "Lassen"] as const;
const topics = ["Half Dome", "Backpacking", "Summer camp", "Gear"] as const;

function matches(post: Post, needle: string) {
  const hay = `${post.title} ${post.description} ${post.author ?? ""} ${(post.tags ?? []).join(" ")}`.toLowerCase();
  return hay.includes(needle.toLowerCase());
}

export function JournalBrowser({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("");
  const [park, setPark] = useState("");
  const [topic, setTopic] = useState("");
  const visible = useMemo(
    () =>
      posts.filter((post) => {
        if (query.trim() && !query.trim().toLowerCase().split(/\s+/).every((word) => matches(post, word))) return false;
        if (park && !matches(post, park)) return false;
        if (topic && !matches(post, topic === "Summer camp" ? "camp" : topic)) return false;
        return true;
      }),
    [posts, query, park, topic],
  );
  const filtering = Boolean(query.trim() || park || topic);

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1 basis-full sm:basis-56">
          <span className="sr-only">Search posts</span>
          <input
            id="blog-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search posts"
            className="w-full rounded-full border border-line bg-card px-4 py-2.5 text-sm text-ink outline-none focus:border-pine"
          />
        </label>
        <select
          aria-label="Park"
          value={park}
          onChange={(event) => setPark(event.target.value)}
          className="blog-filter-select rounded-full border border-line bg-card py-2.5 pl-3 text-sm text-ink"
        >
          <option value="">All parks</option>
          {parks.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          aria-label="Topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="blog-filter-select rounded-full border border-line bg-card py-2.5 pl-3 text-sm text-ink"
        >
          <option value="">All topics</option>
          {topics.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <p className="ml-auto text-sm text-ink">
          <span className="font-semibold">{visible.length}</span> {visible.length === 1 ? "post" : "posts"}
          {filtering ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setPark("");
                setTopic("");
              }}
              className="ml-3 font-semibold underline"
            >
              Clear
            </button>
          ) : null}
        </p>
      </div>

      {visible.length === 0 ? (
        <p className="mt-6 text-ink">Nothing matches. Clear the search or choose All.</p>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <li key={post.path}>
              <Link href={`${post.path}/`} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-[0_1px_0_rgba(23,53,42,0.04)] hover:border-moss">
                <div className="overflow-hidden">
                  <Photo src={post.image} alt="" className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  {post.publishedAt || post.author ? (
                    <p className="text-sm text-muted">
                      {post.publishedAt ? <time dateTime={post.publishedAt}>{formatJournalDate(post.publishedAt)}</time> : null}
                      {post.publishedAt && post.author ? <span> · </span> : null}
                      {post.author ? <span>{post.author}</span> : null}
                    </p>
                  ) : null}
                  <h2 className="mt-1.5 font-serif text-xl leading-tight text-ink group-hover:underline">{post.title}</h2>
                  {post.description && post.description !== post.title ? (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink">{post.description}</p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

