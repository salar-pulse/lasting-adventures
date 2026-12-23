import { sentenceHeading } from "@/lib/heading";

type Block = { tag: string; html: string; text: string };

const VOID = /^(img|br|hr)$/i;

function textOf(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8217;|&rsquo;|&#8216;|&lsquo;/g, "'")
    .replace(/&#8220;|&ldquo;|&#8221;|&rdquo;/g, '"')
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function fold(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function inner(html: string) {
  return html.replace(/^<[^>]+>/, "").replace(/<\/[^>]+>$/, "");
}

function fileKey(src: string) {
  const clean = src.split("?")[0] ?? src;
  return (clean.split("/").pop() ?? clean).toLowerCase();
}

function imagesIn(html: string) {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
}

function srcOf(img: string) {
  return img.match(/\ssrc="([^"]+)"/i)?.[1] ?? "";
}

function parse(html: string): Block[] {
  const blocks: Block[] = [];
  const open = /<(h[2-4]|p|ul|ol|blockquote|div|table|figure)\b[^>]*>/gi;
  let cursor = 0;
  while (cursor < html.length) {
    open.lastIndex = cursor;
    const imgMatch = /<img\b[^>]*>/gi;
    imgMatch.lastIndex = cursor;
    const nextImg = imgMatch.exec(html);
    const nextOpen = open.exec(html);
    if (!nextImg && !nextOpen) break;
    const useImg = Boolean(nextImg && (!nextOpen || nextImg.index < nextOpen.index));
    if (useImg && nextImg) {
      if (nextImg.index > cursor) {
        const loose = html.slice(cursor, nextImg.index).trim();
        if (loose && !/^<\/?[a-z][^>]*>$/i.test(loose)) {
          blocks.push({ tag: "p", html: `<p>${loose}</p>`, text: textOf(loose) });
        }
      }
      blocks.push({ tag: "img", html: nextImg[0], text: "" });
      cursor = nextImg.index + nextImg[0].length;
      continue;
    }
    if (!nextOpen) break;
    if (nextOpen.index > cursor) {
      const loose = html.slice(cursor, nextOpen.index).trim();
      if (loose && textOf(loose)) blocks.push({ tag: "p", html: `<p>${loose}</p>`, text: textOf(loose) });
    }
    const tag = nextOpen[1].toLowerCase();
    const start = nextOpen.index;
    const afterOpen = start + nextOpen[0].length;
    let depth = 1;
    const scan = new RegExp(`</?${tag}\\b[^>]*>`, "gi");
    scan.lastIndex = afterOpen;
    let end = html.length;
    let found: RegExpExecArray | null;
    while ((found = scan.exec(html))) {
      if (found[0][1] === "/") depth -= 1;
      else if (!VOID.test(tag)) depth += 1;
      if (depth === 0) {
        end = found.index + found[0].length;
        break;
      }
    }
    const full = html.slice(start, end);
    blocks.push({ tag, html: full, text: textOf(full) });
    cursor = end;
  }
  return blocks;
}

function headingIcon(text: string) {
  const value = text.toLowerCase();
  if (/faq|question/.test(value)) return "question";
  if (/tip|pack|gear|prepare|bring|what to/.test(value)) return "pack";
  if (/photo|gallery|picture/.test(value)) return "photo";
  if (/hike|trail|route|summit|mile/.test(value)) return "route";
  if (/map|where|location|grove|park/.test(value)) return "pin";
  return "mountain";
}

const marks: Record<string, string> = {
  question:
    '<circle cx="12" cy="12" r="8.2"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.7.9c0 1.6-2.3 2-2.3 3.4"/><path d="M12 16.8h.01"/>',
  pack: '<path d="M8 8.5V7a4 4 0 0 1 8 0v1.5"/><rect x="5" y="8.5" width="14" height="11" rx="2"/><path d="M9 13h6"/>',
  photo: '<rect x="4" y="6" width="16" height="13" rx="2"/><circle cx="9" cy="11" r="1.4"/><path d="m8 16 3.2-3.2 2.2 2.2L16 12l4 4"/>',
  route: '<circle cx="6.5" cy="6.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/><path d="M8.2 8c3.2.4 3.4 7.2 6.6 7.6"/>',
  pin: '<path d="M12 20s6-5.2 6-9.2A6 6 0 0 0 6 10.8C6 14.8 12 20 12 20Z"/><circle cx="12" cy="10.6" r="1.8"/>',
  mountain: '<path d="M3 18.5 8.5 9l3.8 5.2L15 11l6 7.5"/><path d="M3 18.5h18"/>',
};

function heading(block: Block) {
  const text = sentenceHeading(block.text);
  const icon = headingIcon(text);
  const mark = marks[icon] ?? marks.mountain;
  return {
    tag: block.tag,
    text,
    html: `<${block.tag} class="blog-heading"><span class="blog-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${mark}</svg></span><span>${text}</span></${block.tag}>`,
  };
}

function tipItem(block: Block) {
  if (block.tag !== "p") return null;
  const match = inner(block.html).match(/^<strong>([\s\S]*?)<\/strong>\s*([\s\S]+)$/i);
  if (!match) return null;
  const lead = textOf(match[1]);
  const rest = textOf(match[2]);
  if (!lead || !rest || lead.length > 80 || /\?$/.test(lead)) return null;
  return `<li><strong>${match[1].trim()}</strong> ${match[2].trim()}</li>`;
}

function questionOf(block: Block) {
  if (block.tag === "h3" || block.tag === "h4") return block.text.endsWith("?") ? block.text : "";
  if (block.tag !== "p") return "";
  const onlyStrong = inner(block.html).match(/^<strong>([\s\S]*?)<\/strong>$/i);
  const text = onlyStrong ? textOf(onlyStrong[1]) : "";
  return text.endsWith("?") ? text : "";
}

function gallery(images: string[]) {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const image of images) {
    const key = fileKey(srcOf(image));
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(image);
  }
  if (unique.length === 0) return null;
  if (unique.length === 1) return { tag: "img", html: unique[0], text: "" };
  return { tag: "div", html: `<div class="gallery">${unique.join("")}</div>`, text: "" };
}

function dropFeatured(html: string, featured?: string) {
  if (!featured) return html;
  const key = fileKey(featured);
  if (!key) return html;
  return html.replace(/<img\b[^>]*>/gi, (img) => (fileKey(srcOf(img)) === key ? "" : img));
}

export function formatBlogBody(html: string, title = "", featured = "") {
  const source = dropFeatured(html, featured);
  let blocks = parse(source).filter((block) => {
    if (block.tag === "p" && !block.text && imagesIn(block.html).length === 0) return false;
    if ((block.tag === "h2" || block.tag === "h3") && title && fold(block.text) === fold(title)) return false;
    return true;
  });

  const formatted: Block[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (block.tag === "img" || (block.tag === "p" && !block.text && imagesIn(block.html).length > 0) || (block.tag === "figure" && imagesIn(block.html).length > 0)) {
      const images = block.tag === "img" ? [block.html] : imagesIn(block.html);
      while (i + 1 < blocks.length) {
        const next = blocks[i + 1];
        const more =
          next.tag === "img" || (next.tag === "p" && !next.text && imagesIn(next.html).length > 0) || (next.tag === "figure" && imagesIn(next.html).length > 0)
            ? next.tag === "img"
              ? [next.html]
              : imagesIn(next.html)
            : null;
        if (!more) break;
        images.push(...more);
        i += 1;
      }
      const group = gallery(images);
      if (group) formatted.push(group);
      continue;
    }

    if (block.tag === "h2" || block.tag === "h3" || block.tag === "h4") {
      formatted.push(heading(block));
      if (/faq|frequently asked/i.test(block.text)) {
        while (i + 1 < blocks.length) {
          const question = questionOf(blocks[i + 1]);
          if (!question) break;
          i += 1;
          const answers: string[] = [];
          while (i + 1 < blocks.length && !questionOf(blocks[i + 1]) && blocks[i + 1].tag !== "h2") {
            answers.push(blocks[i + 1].html);
            i += 1;
          }
          formatted.push({
            tag: "div",
            html: `<div class="qa"><h3>${sentenceHeading(question)}</h3><div class="qa-body">${answers.join("")}</div></div>`,
            text: question,
          });
        }
      }
      continue;
    }

    const tip = tipItem(block);
    if (tip) {
      const items = [tip];
      while (i + 1 < blocks.length) {
        const nextTip = tipItem(blocks[i + 1]);
        if (!nextTip) break;
        items.push(nextTip);
        i += 1;
      }
      if (items.length > 1) {
        formatted.push({ tag: "ul", html: `<ul>${items.join("")}</ul>`, text: items.join(" ") });
        continue;
      }
    }

    formatted.push(block);
  }

  return formatted.map((block) => block.html).join("");
}
