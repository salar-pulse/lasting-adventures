import type { Block } from "@/lib/types";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function blocksToHtml(blocks: Block[]) {
  return blocks
    .map((block) => {
      if (block.type === "paragraph") return `<p>${escapeHtml(block.text)}</p>`;
      if (block.type === "heading") return `<h2>${escapeHtml(block.text)}</h2>`;
      if (block.type === "note") return `<p class="note">${escapeHtml(block.text)}</p>`;
      if (block.type === "list") return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
      return `<ul>${block.items.map((item) => `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`).join("")}</ul>`;
    })
    .join("");
}

export function paragraphsToHtml(paragraphs: string[]) {
  return paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("");
}

export function comparableHtml(html: string) {
  return html.replace(/\s+/g, " ").replace(/> </g, "><").trim();
}

const allowedTags = new Set([
  "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "em", "b", "i", "u", "a", "ul", "ol", "li",
  "img", "blockquote", "figure", "figcaption", "div", "span", "section", "table", "thead", "tbody", "tr", "th", "td",
  "dl", "dt", "dd", "sup", "sub", "iframe",
]);

const allowedAttrs = new Set(["href", "src", "alt", "title", "class", "target", "rel", "colspan", "rowspan", "id", "loading", "allow", "allowfullscreen", "frameborder", "data-catalog"]);

function safeUrl(value: string) {
  const trimmed = value.trim();
  if (/^\s*javascript:/i.test(trimmed) || /^\s*data:/i.test(trimmed)) return "";
  if (trimmed.startsWith("/") || trimmed.startsWith("https://") || trimmed.startsWith("http://") || trimmed.startsWith("mailto:") || trimmed.startsWith("#")) return trimmed;
  return "";
}

function cleanAttrs(raw: string) {
  const attrs: string[] = [];
  const pattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(raw))) {
    const name = match[1].toLowerCase();
    const value = match[3] ?? match[4] ?? match[5] ?? "";
    if (name.startsWith("on") || !allowedAttrs.has(name)) continue;
    const next = name === "href" || name === "src" ? safeUrl(value) : value;
    if ((name === "href" || name === "src") && !next) continue;
    attrs.push(`${name}="${escapeHtml(next)}"`);
  }
  return attrs.length ? ` ${attrs.join(" ")}` : "";
}

export function sanitizeHtml(input: string) {
  const stripped = input
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  return stripped.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (match, tag: string, attrs: string) => {
    const name = tag.toLowerCase();
    if (!allowedTags.has(name)) return "";
    if (match.startsWith("</")) return `</${name}>`;
    const cleaned = cleanAttrs(attrs);
    if (name === "br" || name === "hr" || name === "img" || name === "iframe") return `<${name}${cleaned}>`;
    return `<${name}${cleaned}>`;
  });
}

export function htmlHasContent(html: string) {
  return /<img\b/i.test(html) || htmlHasWords(html);
}

export function htmlHasWords(html: string) {
  return html.replace(/<[^>]+>/g, "").replace(/&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ").trim().length > 0;
}
