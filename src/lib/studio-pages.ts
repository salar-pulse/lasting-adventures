import { IA_MAIN, IA_SECTIONS, type IaSectionId } from "@/content/ia";
import { ORG_MAIN, ORG_SECTIONS } from "@/content/org-ia";
import { collections } from "@/content/site";
import { resolvePageIa, iaSitemapCatalog } from "@/lib/ia";
import { resolveOrgPageIa, orgSitemapCatalog } from "@/lib/org-ia";
import { activePages } from "@/lib/pages";
import { isOrgSite } from "@/lib/site-mode";
import { getBlogPost } from "@/lib/blog";
import { composeBlogHtml } from "@/lib/blog-format";
import { getAllTrips, getCollection, getLongformIndex, getLongformMeta, getPage, getPageLayout, inSitemap, isHidden, normalizePath } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { getLongformHtml, leadImage, readSeedHtml } from "@/lib/longform";
import { blocksToHtml, htmlHasWords, paragraphsToHtml } from "@/lib/rich-html";
import { keywordLine } from "@/lib/search-meta";
import { blogPostSlug } from "@/lib/studio-nav";
import { landingFor } from "@/lib/landings";
import { secondaryFor } from "@/lib/secondaries";
import { storyHtml, storyLayout, type TripLayout } from "@/lib/trip-layout";
import type { Block } from "@/lib/types";

export type StudioItem = { path: string; title: string; kind: string; depth: number; removed: boolean; created: boolean };

export type StudioSection = {
  id: string;
  label: string;
  items: StudioItem[];
};

const comSectionOrder: { id: IaSectionId; label: string }[] = [
  { id: "home", label: "Home" },
  ...IA_MAIN.map((id) => ({ id, label: IA_SECTIONS[id].name })),
  { id: "util", label: IA_SECTIONS.util.name },
];

const orgSectionOrder = [
  { id: "home", label: "Home" },
  ...ORG_MAIN.map((id) => ({ id, label: ORG_SECTIONS[id].name })),
  { id: "util", label: ORG_SECTIONS.util.name },
];

const orgProgramPaths = new Set([
  "/programs",
  "/yosemite-outdoor-education",
  "/olympic-national-park-summer-camp-for-kids",
  "/lassen-outdoor-summer-camps",
  "/joshua-tree-national-park-youth-camps",
  "/adventure-based-outdoor-education",
  "/yosemite-boy-girl-scouts-trips",
  "/inyo-national-forest-trips",
  "/family-programs",
]);

const orgAboutPaths = new Set([
  "/our-mission",
  "/justice-equity-diversity-inclusion",
  "/history",
  "/faqs",
  "/our-team",
  "/board-of-directors",
  "/working-for-lasting-adventures",
  "/contact",
]);

const orgSupportPaths = new Set(["/scholarships", "/donate", "/current-sponsors", "/our-giving"]);

function keptOnOrgStudio(path: string, created: boolean) {
  if (!isOrgSite()) return true;
  if (path === "/" || created) return true;
  if (path === "/blog" || path.startsWith("/blog/")) return true;
  if (orgProgramPaths.has(path) || orgAboutPaths.has(path) || orgSupportPaths.has(path)) return true;
  if (path.startsWith("/about-lasting-adventures/")) return true;
  return false;
}

function sectionFor(path: string) {
  if (isOrgSite()) {
    const ia = resolveOrgPageIa(path);
    if (ia.section === "home") return "Home";
    if (ia.section === "journal") return ORG_SECTIONS.journal.name;
    return ORG_SECTIONS[ia.section]?.name ?? "More";
  }
  const ia = resolvePageIa(path);
  if (ia.section === "home") return "Home";
  return IA_SECTIONS[ia.section as IaSectionId]?.name ?? "More";
}

function parentPath(path: string, known: Set<string>) {
  const parts = path.split("/").filter(Boolean);
  for (let index = parts.length - 1; index >= 1; index -= 1) {
    const candidate = `/${parts.slice(0, index).join("/")}`;
    if (known.has(candidate)) return candidate;
  }
  return null;
}

export function contentSections(): StudioSection[] {
  const tripPaths = new Set(getAllTrips().map((trip) => trip.path));
  const records = new Map<string, { path: string; title: string; kind: string; section: string; created: boolean }>();

  if (isOrgSite()) {
    const home = getPage("/");
    if (home) records.set("/", { path: "/", title: "Homepage", kind: "Home", section: "Home", created: false });
  }
  for (const collection of collections) {
    if (tripPaths.has(collection.path) || !keptOnOrgStudio(collection.path, false)) continue;
    const current = getCollection(collection.path);
    records.set(collection.path, { path: collection.path, title: current?.title ?? collection.title, kind: secondaryFor(collection.path) ? "Secondary" : landingFor(collection.path) ? "Landing" : "Guide", section: sectionFor(collection.path), created: false });
  }
  for (const page of activePages()) {
    if (tripPaths.has(page.path) || records.has(page.path) || !keptOnOrgStudio(page.path, false)) continue;
    const current = getPage(page.path);
    records.set(page.path, { path: page.path, title: current?.title ?? page.title, kind: "Page", section: sectionFor(page.path), created: false });
  }
  for (const article of getLongformIndex()) {
    if (tripPaths.has(article.path) || records.has(article.path) || !keptOnOrgStudio(article.path, false)) continue;
    const current = getLongformMeta(article.path);
    records.set(article.path, {
      path: article.path,
      title: current?.title ?? article.title,
      kind: article.path.startsWith("/blog/") ? "Journal" : "Article",
      section: sectionFor(article.path),
      created: false,
    });
  }
  for (const [path, patch] of Object.entries(readStore().pages)) {
    const key = normalizePath(path);
    if (!patch.created || tripPaths.has(key) || records.has(key) || !keptOnOrgStudio(key, true)) continue;
    records.set(key, { path: key, title: patch.title, kind: secondaryFor(key) ? "Secondary" : landingFor(key) ? "Landing" : "Page", section: sectionFor(key), created: true });
  }

  const known = new Set(records.keys());
  const labels = (isOrgSite() ? orgSectionOrder : comSectionOrder).map((entry) => entry.label);
  return labels
    .map((label) => {
      const items = [...records.values()]
        .filter((item) => item.section === label)
        .sort((a, b) => a.path.localeCompare(b.path))
        .map((item) => {
          let depth = 0;
          let parent = parentPath(item.path, known);
          while (parent && records.get(parent)?.section === label) {
            depth += 1;
            parent = parentPath(parent, known);
          }
          return { path: item.path, title: item.title, kind: item.kind, depth, removed: isHidden(item.path), created: item.created };
        });
      return { id: label.toLowerCase().replace(/\s+/g, "-"), label, items };
    })
    .filter((section) => section.items.length > 0);
}

export type PageRow = {
  path: string;
  title: string;
  kind: string;
  parent: string;
  removed: boolean;
  created: boolean;
  inSitemap: boolean;
};

export function pageRows(): PageRow[] {
  const flat = contentSections().flatMap((section) => section.items);
  const known = new Set(flat.map((item) => item.path));
  const titles = new Map(flat.map((item) => [item.path, item.title]));
  return flat
    .map((item) => {
      const parent = parentPath(item.path, known);
      return {
        path: item.path,
        title: item.title,
        kind: item.kind,
        parent: parent ? titles.get(parent) ?? "—" : "—",
        removed: item.removed,
        created: item.created,
        inSitemap: inSitemap(item.path),
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

export type StudioPage = {
  path: string;
  title: string;
  seoTitle: string;
  description: string;
  kicker: string;
  kind: string;
  article: string | null;
  paragraphs: string | null;
  blocks: { index: number; label: string; value: string }[] | null;
  links: { href: string; label: string }[];
  parent: { path: string; title: string } | null;
  children: { path: string; title: string }[];
  removed: boolean;
  created: boolean;
  visualHtml: string;
  note: string | null;
  indexed: boolean;
  shareImage: string;
  shareImageAlt: string;
  keywords: string;
  llmSummary: string;
};

function searchView(path: string, fallback?: { keywords?: string[]; summary?: string; shareImage?: string; shareImageAlt?: string }) {
  const patch = readStore().pages[path];
  return {
    indexed: readStore().placement[path]?.sitemap !== false,
    shareImage: patch?.shareImage || fallback?.shareImage || "",
    shareImageAlt: patch?.shareImageAlt || fallback?.shareImageAlt || "",
    keywords: keywordLine(patch?.keywords?.length ? patch.keywords : fallback?.keywords),
    llmSummary: patch?.llmSummary || fallback?.summary || "",
  };
}

function blockFields(blocks: Block[]) {
  const fields: StudioPage["blocks"] = [];
  const links: StudioPage["links"] = [];
  blocks.forEach((block, index) => {
    if (block.type === "paragraph") fields.push({ index, label: "Paragraph", value: block.text });
    if (block.type === "heading") fields.push({ index, label: "Heading", value: block.text });
    if (block.type === "note") fields.push({ index, label: "Note", value: block.text });
    if (block.type === "list") fields.push({ index, label: "List, one item per line", value: block.items.join("\n") });
    if (block.type === "links") links.push(...block.items.map((item) => ({ href: item.href, label: item.label })));
  });
  return { fields, links };
}

export function studioPage(path: string): StudioPage | null {
  const key = normalizePath(path);
  if (getAllTrips().some((trip) => trip.path === key)) return null;
  const collection = getCollection(key);
  const page = getPage(key);
  const article = getLongformMeta(key);
  if (!collection && !page && !article) return null;

  const html = article ? getLongformHtml(key) : null;
  const sections = contentSections();
  const flat = sections.flatMap((section) => section.items);
  const known = new Set(flat.map((item) => item.path));
  const parentKey = parentPath(key, known);
  const parentItem = parentKey ? flat.find((item) => item.path === parentKey) : null;
  const children = flat.filter((item) => parentPath(item.path, known) === key);

  const title = collection?.title ?? page?.title ?? article?.title ?? "";
  const seoTitle = collection?.seoTitle ?? page?.seoTitle ?? article?.seoTitle ?? article?.title ?? title;
  const description = collection?.description ?? page?.description ?? article?.description ?? "";
  const kicker = collection?.kicker ?? page?.kicker ?? "";
  const showArticle = html != null;
  const blockSet = !showArticle && page ? blockFields(page.blocks) : { fields: null, links: [] as { href: string; label: string }[] };

  return {
    path: key,
    title,
    seoTitle,
    description,
    kicker,
    kind: secondaryFor(key) ? "Secondary" : landingFor(key) ? "Landing" : collection ? "Guide" : page ? "Page" : key.startsWith("/blog/") ? "Journal" : "Article",
    article: showArticle ? html : null,
    paragraphs: collection && !showArticle ? collection.paragraphs.join("\n\n") : null,
    blocks: blockSet.fields,
    links: blockSet.links,
    parent: parentItem ? { path: parentItem.path, title: parentItem.title } : null,
    children: children.map((item) => ({ path: item.path, title: item.title })),
    removed: isHidden(key),
    created: readStore().pages[key]?.created === true,
    visualHtml: visualBody(key),
    ...searchView(key),
    note: key === "/"
      ? "The program grid stays on the homepage. This is the headline, the introduction, the story, and the quotes. Write a quote as its own note: the words, a space, an em dash, and the speaker."
      : secondaryFor(key)
        ? "This is a secondary page: the hero, the facts, the notes, the trips, and the story."
        : landingFor(key)
          ? "This is a landing page: the hero, the search, the intro, the parks, the trip list, and any pricing on the page."
          : templateNote(collection ? "Guide" : page?.template),
  };
}

export function visualBody(path: string) {
  const overlay = readStore().articles[path];
  const seed = readSeedHtml(path);
  if (typeof overlay === "string" && htmlHasWords(overlay)) return overlay;
  if (seed && htmlHasWords(seed)) return seed;
  if (typeof overlay === "string" && overlay.trim()) return overlay;
  if (seed) return seed;
  const page = getPage(path);
  if (page?.blocks.length) return blocksToHtml(page.blocks);
  const collection = getCollection(path);
  if (collection?.paragraphs.length) return paragraphsToHtml(collection.paragraphs);
  return "<p></p>";
}

export function addressLocked(path: string) {
  const key = normalizePath(path);
  if (key === "/" || key === "/blog") return true;
  if (orgProgramPaths.has(key)) return true;
  if (getCollection(key)) return true;
  const page = activePages().find((item) => item.path === key);
  return Boolean(page && page.template !== "article");
}

export function editorLayout(path: string): TripLayout {
  const key = normalizePath(path);
  const slug = blogPostSlug(key);
  const post = slug ? getBlogPost(slug) : null;
  const seeded = getLongformIndex().some((entry) => entry.path === key);
  const html = post && !seeded ? composeBlogHtml(post) : visualBody(key);
  const saved = getPageLayout(key);
  let layout: TripLayout;
  if (!saved) layout = storyLayout(html);
  else if (htmlHasWords(html) && !htmlHasWords(storyHtml(saved))) {
    let filled = false;
    const modules = saved.modules.map((module) => {
      if (filled || module.type !== "html") return module;
      filled = true;
      return { ...module, html };
    });
    if (!filled) modules.unshift({ id: "story", hidden: false, type: "html", html });
    layout = { ...saved, modules };
  } else layout = saved;
  if (!post?.faqs.length || layout.modules.some((module) => module.type === "faqs")) return layout;
  return {
    ...layout,
    modules: [
      ...layout.modules,
      {
        id: "faqs",
        hidden: false,
        type: "faqs",
        items: post.faqs.map((item) => ({ question: item.question, answer: item.answer, ...(item.catalogId ? { catalogId: item.catalogId } : {}) })),
      },
    ],
  };
}

export type JournalByline = {
  author: string;
  tags: string;
  categories: string;
  publishedAt: string;
  modifiedAt: string;
};

export function storyEditor(path: string) {
  const key = normalizePath(path);
  const slug = blogPostSlug(key);
  const post = slug ? getBlogPost(slug) : null;
  const page = studioPage(key);
  const seeded = getLongformIndex().some((entry) => entry.path === key);
  const meta = slug ? getLongformMeta(key) : null;
  const featured = slug && !leadImage(key) ? { shareImage: meta?.image, shareImageAlt: meta?.imageAlt } : {};
  if (!page && !post) return null;
  const view: StudioPage = page ?? {
    path: key,
    title: post?.title ?? "",
    seoTitle: post?.seoTitle || post?.title || "",
    description: post?.description || post?.summary || "",
    kicker: "",
    kind: "Journal",
    article: post?.html ?? null,
    paragraphs: null,
    blocks: null,
    links: [],
    parent: { path: "/blog", title: "Journal" },
    children: [],
    removed: post?.status !== "published",
    created: true,
    visualHtml: post?.html || "<p></p>",
    note: null,
    ...searchView(key, {
      keywords: post?.keywords?.length ? post.keywords : meta?.keywords,
      summary: post?.summary,
      ...featured,
    }),
  };
  const search = searchView(key, {
    keywords: post?.keywords?.length ? post.keywords : meta?.keywords,
    summary: post?.summary,
    ...featured,
  });
  const status: "draft" | "published" = page?.removed || post?.status === "draft" ? "draft" : "published";
  const byline: JournalByline | null = slug
    ? {
        author: post?.author ?? meta?.author ?? "",
        tags: (post?.tags ?? meta?.tags ?? []).join(", "),
        categories: (post?.categories ?? meta?.categories ?? []).join(", "),
        publishedAt: post?.publishedAt || meta?.publishedAt || "",
        modifiedAt: meta?.modifiedAt || "",
      }
    : null;
  return {
    page: { ...view, ...search },
    layout: editorLayout(key),
    journal: Boolean(slug),
    byline,
    status,
    addressLocked: addressLocked(key),
    canDelete: Boolean(post && !seeded),
    deleteSlug: post?.slug ?? "",
  };
}

function templateNote(kind: string | undefined) {
  if (kind === "Guide") return "The trip list stays below this text.";
  if (kind === "directory") return "The list of pages in this section stays below this text.";
  if (kind === "difficulty") return "The difficulty groups and trip cards stay below this text.";
  if (kind === "request" || kind === "contact") return "The request form stays below this text.";
  return null;
}

export type SitemapRow = {
  path: string;
  title: string;
  kind: string;
  parentPath: string;
  depth: number;
  included: boolean;
  hidden: boolean;
  locked: boolean;
  href: string | null;
  section?: string;
  sub?: string;
};

export function sitemapCatalog(): SitemapRow[] {
  const catalog = isOrgSite() ? orgSitemapCatalog() : iaSitemapCatalog();
  return catalog.map((row) => ({
    path: row.path,
    title: row.title,
    kind: row.kind,
    parentPath: row.parentPath,
    depth: row.depth,
    included: row.included,
    hidden: row.hidden,
    locked: row.locked,
    href: row.href,
    section: row.section,
    sub: row.sub,
  }));
}
