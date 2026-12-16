/** A short opening, shown in bold, so a details line can be scanned. */

export type LineMark = { phrase: string; href: string };

export type LineLead = {
  text: string;
  /** Words at the start of the line. Empty when the line is left plain. */
  lead: string;
  /** The opening was cleared on purpose, so it stays unbolded. */
  plain: boolean;
  marks: LineMark[];
};

const SMALL = new Set(["a", "an", "the", "and", "or", "of", "to", "for", "our", "in", "on", "with", "&"]);

export function openingLead(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";

  const colon = clean.indexOf(":");
  if (colon > 0 && colon <= 48) return clean.slice(0, colon).trim();

  const sentence = clean.match(/^(.+?[.!?])(?:\s|$)/);
  if (sentence && sentence[1].length <= 48) return sentence[1].replace(/[.!?]+$/, "").trim();

  const commas = clean.split(",");
  let best = "";
  let acc = "";
  for (let i = 0; i < commas.length - 1; i += 1) {
    acc = i === 0 ? commas[0] : `${acc},${commas[i]}`;
    const candidate = acc.trim();
    if (/FAQs$/i.test(candidate) && candidate.length >= 8 && candidate.length <= 56) return candidate;
    if (candidate.length >= 16 && candidate.length <= 56) best = candidate;
    if (candidate.length > 56) break;
  }
  if (best) return best.length < 28 ? extendClause(clean, best) : best;

  const words = clean.replace(/[.!?]+$/, "").split(" ");
  let lead = "";
  for (let i = 0; i < words.length && i < 10; i += 1) {
    const next = lead ? `${lead} ${words[i]}` : words[i];
    if (lead && next.length > 64) break;
    lead = next;
    const word = words[i].replace(/[^a-z&]+$/i, "").toLowerCase();
    const nextWord = words[i + 1]?.replace(/[^a-z&]+$/i, "").toLowerCase() ?? "";
    if (nextWord === "adjacent") break;
    if ((nextWord === "and" || nextWord === "or") && i >= 3 && lead.length >= 28) break;
    if (i >= 5 && SMALL.has(nextWord) && nextWord !== "&") break;
    if (i >= 6 && !SMALL.has(word) && nextWord !== "&") break;
  }
  while (lead.includes(" ")) {
    const last = lead.split(" ").at(-1)?.replace(/[^a-z&]+$/i, "").toLowerCase() ?? "";
    if (!SMALL.has(last)) break;
    lead = lead.slice(0, lead.lastIndexOf(" "));
  }
  return lead.trim();
}

function extendClause(clean: string, best: string) {
  let extended = best;
  const rest = clean.slice(best.length);
  const chunks = rest.match(/,?\s*\S+/g) ?? [];
  for (const chunk of chunks) {
    const word = chunk.replace(/^[,\s]+/, "").replace(/[^a-z&]+$/i, "");
    if (/^(affect|your|please|this|you|we|a|the)$/i.test(word)) break;
    const next = `${extended}${chunk.startsWith(",") ? chunk : ` ${chunk.trim()}`}`;
    if (next.length > 64) break;
    extended = next;
  }
  return extended.trim();
}

export function emphasizeLeads(html: string) {
  return html.replace(/<(ul|ol)\b[^>]*>[\s\S]*?<\/\1>|<p\b[^>]*>[\s\S]*?<\/p>/gi, (block) => {
    if (/^<(ul|ol)/i.test(block)) {
      return block.replace(/<li(\s[^>]*)?>([\s\S]*?)<\/li>/gi, (full, attrs: string | undefined, inner: string) =>
        emphasizeTag("li", attrs ?? "", inner, full),
      );
    }
    const attrs = block.match(/^<p(\s[^>]*)?>/i)?.[1] ?? "";
    const inner = block.replace(/^<p\b[^>]*>|<\/p>$/gi, "");
    return emphasizeTag("p", attrs, inner, block);
  });
}

function emphasizeTag(tag: "li" | "p", attrs: string, inner: string, original: string) {
  if (/\bplain\b/.test(attrs) || /^(?:\s*<(?:em|i|span)\b[^>]*>\s*)*<(strong|b)\b/i.test(inner)) return original;
  const lead = openingLead(visibleText(inner));
  if (!lead) return original;
  const wrapped = wrapLead(inner, lead);
  if (!wrapped) return original;
  return `<${tag}${attrs}>${wrapped}</${tag}>`;
}

export function readLine(inner: string, attrs: string, suggest: boolean): LineLead {
  const plain = /\bplain\b/.test(attrs);
  const leadMatch = inner.match(/^(?:\s*<(?:em|i|span)\b[^>]*>\s*)*<strong>([\s\S]*?)<\/strong>/i);
  const fromHtml = leadMatch ? visibleText(leadMatch[1]) : "";
  const text = visibleText(inner);
  const marks = [...inner.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)].map((match) => ({
    href: decode(match[1]),
    phrase: visibleText(match[2]),
  }));
  const lead = plain ? "" : fromHtml || (suggest ? openingLead(text) : "");
  return { text, lead, plain, marks: marks.filter((mark) => mark.phrase && mark.href) };
}

export function writeLine(item: LineLead) {
  const text = item.text.replace(/\s+/g, " ").trim();
  const lead = item.plain ? "" : item.lead.replace(/\s+/g, " ").trim();
  let html = escapeHtml(text);
  if (lead && text.startsWith(lead)) {
    html = `<strong>${escapeHtml(lead)}</strong>${escapeHtml(text.slice(lead.length))}`;
  }
  const marks = [...item.marks].filter((mark) => mark.phrase.trim() && mark.href.trim()).sort((a, b) => b.phrase.length - a.phrase.length);
  for (const mark of marks) {
    const phrase = escapeHtml(mark.phrase.replace(/\s+/g, " ").trim());
    if (!phrase || !html.includes(phrase)) continue;
    html = html.replace(phrase, `<a href="${escapeHtml(mark.href.trim())}">${phrase}</a>`);
  }
  return `<li${item.plain ? ' class="plain"' : ""}>${html}</li>`;
}

function wrapLead(inner: string, lead: string) {
  const parts = inner.split(/(<[^>]+>)/g).filter((part) => part !== "");
  let need = lead.replace(/\s+/g, " ").trim();
  let html = "";
  let open = false;
  let depth = 0;
  const close = () => {
    if (open && depth === 0) {
      html += "</strong>";
      open = false;
    }
  };
  for (const part of parts) {
    if (part.startsWith("<")) {
      if (!open) {
        html += part;
        continue;
      }
      const closing = /^<\//.test(part);
      const selfClosing = /\/>$/.test(part) || /^<(br|img|hr)\b/i.test(part);
      if (!selfClosing && !closing) depth += 1;
      if (closing) depth = Math.max(0, depth - 1);
      html += part;
      if (!need) close();
      continue;
    }
    if (!need) {
      close();
      html += part;
      continue;
    }
    const taken = takePrefix(part, need);
    if (!taken.raw) {
      close();
      html += part;
      continue;
    }
    if (!open) {
      html += "<strong>";
      open = true;
    }
    if (taken.restRaw && depth > 0) {
      html += part;
      need = "";
      continue;
    }
    html += taken.raw;
    need = taken.rest;
    if (taken.restRaw) {
      close();
      html += taken.restRaw;
    }
  }
  if (open && depth === 0) html += "</strong>";
  return need ? "" : html;
}

function takePrefix(raw: string, need: string) {
  let ri = 0;
  let ni = 0;
  let consumed = 0;
  while (ri < raw.length && ni < need.length) {
    if (isSpace(raw[ri]) && isSpace(need[ni])) {
      while (ri < raw.length && isSpace(raw[ri])) ri += 1;
      while (ni < need.length && isSpace(need[ni])) ni += 1;
      consumed = ri;
      continue;
    }
    const entity = raw.slice(ri).match(/^&(?:#\d+|#x[\da-f]+|[a-z]+);/i);
    const chunk = entity ? decode(entity[0]) : raw[ri];
    if (chunk !== need[ni]) break;
    ri += entity ? entity[0].length : 1;
    ni += chunk.length;
    consumed = ri;
  }
  return { raw: raw.slice(0, consumed), restRaw: raw.slice(consumed), rest: need.slice(ni).trimStart() };
}

function isSpace(value: string | undefined) {
  return value === " " || value === "\n" || value === "\t" || value === "\r" || value === "\f";
}

function visibleText(html: string) {
  return decode(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}

function decode(value: string) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&#8217;|&rsquo;/gi, "’")
    .replace(/&#8220;|&ldquo;/gi, "“")
    .replace(/&#8221;|&rdquo;/gi, "”")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)));
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
