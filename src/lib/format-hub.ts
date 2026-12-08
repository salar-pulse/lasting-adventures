type Block = { tag: string; html: string; text: string };

const BLOCK = /<(h2|h3|h4|p|ul|ol|blockquote|div|table)\b[^>]*>[\s\S]*?<\/\1>/gi;
const SMALL = new Set(["a", "an", "the", "and", "or", "but", "for", "nor", "on", "at", "to", "from", "by", "of", "in", "with", "as", "if"]);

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

function readableHeading(text: string) {
  const letters = text.replace(/[^A-Za-z]/g, "");
  if (letters.length < 2 || letters !== letters.toUpperCase()) return text;
  return text.toLowerCase().replace(/[a-z0-9]+(?:['’][a-z0-9]+)*/g, (word, offset, full) => {
    const before = full.slice(0, offset);
    const starts = offset === 0 || /[.!?]\s*$/.test(before);
    const isLast = !/[a-z]/i.test(full.slice(offset + word.length));
    if (/^i(?:['’]|$)/.test(word)) return `I${word.slice(1)}`;
    if (!starts && !isLast && SMALL.has(word)) return word;
    return word.charAt(0).toUpperCase() + word.slice(1);
  });
}

function parse(html: string): Block[] {
  return [...html.replace(/([a-z][.!?])([A-Z])/g, "$1 $2").matchAll(BLOCK)].map((match) => {
    const full = match[0];
    const tag = full.match(/^<([a-z0-9]+)/i)?.[1].toLowerCase() ?? "p";
    return { tag, html: full, text: textOf(full) };
  });
}

function inner(html: string) {
  return html.replace(/^<[^>]+>/, "").replace(/<\/[^>]+>$/, "");
}

function heading(block: Block, as: "h2" | "h3" | "h4" | "p") {
  const text = readableHeading(block.text);
  const content = text === block.text ? inner(block.html) : text;
  if (as === "p") return { tag: "p", html: `<p class="dek">${content}</p>`, text };
  return { tag: as, html: `<${as}>${content}</${as}>`, text };
}

function isRequest(text: string) {
  return /^(request a trip|book now|check availability)$/i.test(text);
}

function buttonFor(block: Block): Block | null {
  if (block.tag !== "p") return null;
  if (isRequest(block.text)) {
    return { tag: "p", html: `<p class="cta"><a href="/trip-request-form/">${readableHeading(block.text)}</a></p>`, text: block.text };
  }
  const links = [...block.html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)];
  if (links.length !== 1) return null;
  const label = textOf(links[0][2]);
  if (!label || label !== block.text || label.length > 80) return null;
  return { tag: "p", html: `<p class="cta"><a href="${links[0][1]}">${links[0][2]}</a></p>`, text: label };
}

export function fullSizeSrc(src: string) {
  return src.replace(/-\d+x\d+(?=\.\w+(?:\?|$))/, "");
}

function srcKey(img: string) {
  const src = img.match(/\ssrc="([^"]+)"/i)?.[1] ?? img;
  return fullSizeSrc(src);
}

function imagesIn(html: string) {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
}

function isLogo(html: string) {
  return /logo|badge|yelp|review-us-on-google/i.test(html);
}

function isPhoto(block: Block) {
  if (block.tag === "div" && /class="gallery"/.test(block.html)) return true;
  if (block.tag !== "p" || block.text.length > 0) return false;
  const images = imagesIn(block.html);
  return images.length > 0 && !images.every(isLogo);
}

function gallery(blocks: Block[]): Block {
  const seen = new Set<string>();
  const images: string[] = [];
  for (const block of blocks) {
    for (const image of imagesIn(block.html)) {
      const key = srcKey(image);
      if (seen.has(key)) continue;
      seen.add(key);
      images.push(image.replace(/\ssrc="([^"]+)"/i, (_match, src) => ` src="${fullSizeSrc(src)}"`));
    }
  }
  return { tag: "div", html: `<div class="gallery">${images.join("")}</div>`, text: "" };
}

function isFact(text: string) {
  return /^(mileage|recommended length|length|duration|difficulty)\s*:/i.test(text) && text.length < 140;
}

function facts(blocks: Block[]): Block {
  const rows = blocks
    .map((block) => {
      const html = inner(block.html);
      const split = html.split(/:/);
      const label = textOf(split.shift() ?? "");
      const value = split.join(":").trim();
      return `<div><dt>${label}</dt><dd>${value}</dd></div>`;
    })
    .join("");
  return { tag: "dl", html: `<dl class="spec">${rows}</dl>`, text: blocks.map((block) => block.text).join(" ") };
}

function listItems(html: string) {
  return [...html.matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/gi)].map((match) => match[0]);
}

function mergedList(blocks: Block[]): Block {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const block of blocks) {
    for (const item of listItems(block.html)) {
      const key = fold(textOf(item));
      if (!key || seen.has(key)) continue;
      seen.add(key);
      items.push(item);
    }
  }
  if (items.length === 1 && textOf(items[0]).length < 90) {
    const text = textOf(items[0]);
    return { tag: "p", html: `<p class="proof">${text}</p>`, text };
  }
  const short = items.every((item) => textOf(item).length < 90) && items.length <= 8;
  const tag = blocks[0]?.tag === "ol" ? "ol" : "ul";
  const html = short ? `<ul class="highlights">${items.join("")}</ul>` : `<${tag}>${items.join("")}</${tag}>`;
  return { tag, html, text: items.map((item) => textOf(item)).join(" ") };
}

function sentence(block: Block, kind: "note" | "closer"): Block {
  return { tag: "p", html: `<p class="${kind}">${inner(block.html)}</p>`, text: block.text };
}

function quoteFor(block: Block): Block | null {
  if (block.tag !== "p" || !/^["“']/.test(block.text)) return null;
  const html = inner(block.html).replace(/<\/?strong>/gi, "");
  const attr = html.match(/\s+[–—-]\s+(<a\b[\s\S]*?<\/a>)\s*$/);
  if (!attr || attr.index === undefined) return { tag: "blockquote", html: `<blockquote><p>${html}</p></blockquote>`, text: block.text };
  const body = html.slice(0, attr.index).trim();
  return { tag: "blockquote", html: `<blockquote><p>${body}</p><p class="who">${attr[1]}</p></blockquote>`, text: block.text };
}

function cluster(blocks: Block[], take: (block: Block) => boolean, build: (group: Block[]) => Block) {
  const next: Block[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    if (!take(blocks[i])) {
      next.push(blocks[i]);
      continue;
    }
    const group = [blocks[i]];
    while (i + 1 < blocks.length && take(blocks[i + 1])) {
      i += 1;
      group.push(blocks[i]);
    }
    next.push(build(group));
  }
  return next;
}

export function formatHubBody(html: string, title = "") {
  let blocks = parse(html);
  if (blocks.length === 0) return html;

  if (blocks[0]?.tag === "h2" && blocks[1]?.tag === "h2") blocks.shift();
  blocks = blocks.filter((block) => {
    if (block.tag === "h4" && /^learn more:?$/i.test(block.text)) return false;
    if (/^(trip filters|find trips|view trips|filters)$/i.test(block.text)) return false;
    if (/^(destination|trip month|trip length|trip difficulty)$/i.test(block.text)) return false;
    if (/checkboxes/i.test(block.text)) return false;
    if (/\(0\)/.test(block.text) && /(january|day hike|easy|national park)/i.test(block.text)) return false;
    if (block.tag === "h2" && title && fold(block.text) === fold(title)) return false;
    if (block.tag === "p" && !block.text && !/<img\b/i.test(block.html)) return false;
    return true;
  });

  const seenHeadings = new Set<string>();
  blocks = blocks.flatMap((block) => {
    if (block.tag !== "h2" && block.tag !== "h3" && block.tag !== "h4") return [block];
    const text = readableHeading(block.text);
    const key = fold(text);
    if (block.tag === "h2" && seenHeadings.has(key)) return [];
    seenHeadings.add(key);
    return [heading(block, block.tag as "h2" | "h3" | "h4")];
  });

  if (blocks[0]?.tag === "h2" || blocks[0]?.tag === "h3") {
    blocks[0] = heading(blocks[0], "p");
  } else if (blocks[0]?.tag === "p" && blocks[0].text.length <= 180 && /^<(em|i)>[\s\S]*<\/(em|i)>$/i.test(inner(blocks[0].html).trim())) {
    blocks[0] = { tag: "p", html: `<p class="dek">${inner(blocks[0].html).replace(/<\/?(em|i)>/gi, "")}</p>`, text: blocks[0].text };
  }
  if (blocks.length === 0) return "";

  blocks = blocks.map((block) => buttonFor(block) ?? quoteFor(block) ?? block);
  blocks = cluster(blocks, isPhoto, gallery);
  blocks = cluster(blocks, (block) => block.tag === "ul" || block.tag === "ol", mergedList);
  blocks = cluster(blocks, (block) => isFact(block.text), facts);

  const offered: Block[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    if (blocks[i].tag !== "h3") {
      offered.push(blocks[i]);
      continue;
    }
    const group = [blocks[i]];
    while (i + 1 < blocks.length && blocks[i + 1].tag !== "h2" && blocks[i + 1].tag !== "h3") {
      i += 1;
      group.push(blocks[i]);
    }
    if (group.length === 1) {
      const next = blocks[i + 1];
      offered.push(sentence(group[0], next?.tag === "h2" || next?.tag === "h3" ? "note" : "closer"));
      continue;
    }
    offered.push(...group);
  }

  return offered.map((block) => block.html).join("");
}

export function formatHubPage(html: string, title = "") {
  const formatted = formatHubBody(html, title);
  const tag = formatted.match(/<img\b[^>]*>/i)?.[0];
  const src = tag?.match(/\ssrc="([^"]+)"/i)?.[1];
  if (!tag || !src) return { html: formatted, image: null as { src: string; alt: string } | null };
  const alt = tag.match(/\salt="([^"]*)"/i)?.[1] ?? "";
  const next = formatted.replace(tag, "").replace(/<div class="gallery">\s*<\/div>/gi, "");
  return { html: next, image: { src: fullSizeSrc(src), alt } };
}
