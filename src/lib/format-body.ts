import { sentenceHeading, sentenceHeadingsInHtml } from "@/lib/heading";
import { emphasizeLeads } from "@/lib/lead-in";

type Block = { tag: string; html: string; text: string };

const BLOCK = /<(h2|h3|h4|p|ul|ol|blockquote|div|table)\b[^>]*>[\s\S]*?<\/\1>/gi;

const LABEL =
  /^(availability|duration|mileage & difficulty|length|price|cost|per person|departure info|departure|departs from|meeting time|meeting location|pickup|entering grades?)$/i;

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

function escapeText(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function inner(html: string) {
  return html.replace(/^<[^>]+>/, "").replace(/<\/[^>]+>$/, "");
}

function spaceSentences(html: string) {
  return html.replace(/([a-z][.!?])([A-Z])/g, "$1 $2");
}

function parse(html: string): Block[] {
  return [...html.matchAll(BLOCK)].map((match) => {
    const full = match[0];
    const tag = full.match(/^<([a-z0-9]+)/i)?.[1].toLowerCase() ?? "p";
    return { tag, html: full, text: textOf(full) };
  });
}

function sameName(text: string, name: string) {
  const fold = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "");
  return fold(text) === fold(name);
}

function similarName(text: string, name: string) {
  if (!text || text.length > 90 || text.endsWith("?")) return false;
  if (sameName(text, name)) return true;
  const words = (value: string) => value.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 3);
  const nameWords = words(name);
  if (nameWords.length < 2) return false;
  const textWords = words(text);
  if (textWords.length > nameWords.length + 4) return false;
  const known = new Set(textWords);
  const hit = nameWords.filter((word) => known.has(word)).length;
  return hit / nameWords.length >= 0.6;
}

function firstHref(html: string) {
  return /href="([^"]+)"/i.exec(html)?.[1] ?? null;
}

function isPermitCopy(text: string) {
  return (
    /all(?:\s+\d{4})?\s+dates remain tentative/i.test(text) ||
    /fully permitted through/i.test(text) ||
    /permits are received in mid-april/i.test(text) ||
    /^see here for more info\.?$/i.test(text)
  );
}

function isMapPointer(text: string) {
  return /detailed map|elevation profile/i.test(text) && !/mileage\/elevation/i.test(text);
}

const DAY_WORDS: Record<string, string> = {
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
  eleven: "11",
  twelve: "12",
  thirteen: "13",
};

function dayLead(text: string) {
  const numbered = text.match(/^Day\s+(\d+(?:\s*[-–—]\s*\d+)?)\s*[:.\-–—]\s*/i);
  if (numbered) {
    return { title: `Day ${numbered[1].replace(/\s+/g, "")}`, rest: text.slice(numbered[0].length).trim() };
  }
  const named = text.match(/^Day\s+(One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen)\s*[:.\-–—]\s*/i);
  if (named) {
    return { title: `Day ${DAY_WORDS[named[1].toLowerCase()]}`, rest: text.slice(named[0].length).trim() };
  }
  return null;
}

function detailLists(html: string) {
  return [...html.matchAll(/<ul\b[^>]*>[\s\S]*?<\/ul>/gi)].filter((match) => !/class="highlights"/.test(match[0]));
}

function looksLikeDetails(html: string) {
  const lists = detailLists(html)
    .map((match) => match[0])
    .join(" ");
  return /all-inclusive|equipment list|packing list|terms &(?:amp;)? conditions|required (?:half dome )?(?:cable )?permits|cancellation policies/i.test(
    lists,
  );
}

function splitDetailsHtml(html: string) {
  const lists = detailLists(html);
  const first = lists[0];
  const last = lists.at(-1);
  if (!first || first.index == null || !last || last.index == null) return { before: html, details: "", after: "" };
  const start = first.index;
  const end = last.index + last[0].length;
  return {
    before: html.slice(0, start).trim(),
    details: html.slice(start, end).trim(),
    after: html.slice(end).trim(),
  };
}

function isClosingItineraryNote(text: string) {
  return /^this is a sample(?:\s+\d+-day)? itinerary\b/i.test(text) || /^although we do our best to follow this itinerary/i.test(text);
}

function isItineraryAside(text: string) {
  return (
    /^(note|other|scholarship)\b/i.test(text) ||
    /^remember this is only a sample/i.test(text) ||
    isClosingItineraryNote(text)
  );
}

function isItineraryFooterBlock(block: Block) {
  if (block.tag === "p") return isItineraryAside(block.text);
  return block.tag === "h4" && /^scholarship\b/i.test(block.text);
}

function daysFollow(blocks: Block[], start: number) {
  for (let cursor = start; cursor < blocks.length; cursor += 1) {
    const block = blocks[cursor];
    if (block.tag === "h4" && /class="day"/.test(block.html)) return true;
    if (block.tag === "ul" || block.tag === "ol" || block.tag === "h2") return false;
    if (block.tag === "h3" && block.text.endsWith("?")) return false;
  }
  return false;
}

function introducesItinerary(blocks: Block[], index: number) {
  for (let cursor = index + 1; cursor < Math.min(blocks.length, index + 4); cursor += 1) {
    const block = blocks[cursor];
    if (block.tag === "h4" && (/class="day"/.test(block.html) || /^day\s+\d+/i.test(block.text))) return true;
    if (block.tag === "p" && (/^this is a sample(?:\s+\d+-day)? itinerary\b/i.test(block.text) || dayLead(block.text))) return true;
    if (rank(block.tag) > 0) return false;
  }
  return false;
}

function itineraryFooterHtml(block: Block) {
  if (block.tag === "h4") return `<p><strong>${inner(block.html)}</strong></p>`;
  return block.html;
}

function labelOf(block: Block) {
  const text = block.text.replace(/:$/, "").trim();
  return LABEL.test(text) ? text.replace(/:$/, "") : null;
}

function isAsideNote(block: Block) {
  return /^all tours are private$/i.test(block.text);
}

function isBannerTitle(block: Block) {
  if (block.tag !== "p" || /[.!?]/.test(block.text)) return false;
  if (block.text.length < 12 || block.text.length > 72 || !/\s/.test(block.text)) return false;
  const letters = block.text.replace(/[^A-Za-z]/g, "");
  return letters.length >= 8 && letters === letters.toUpperCase();
}

function isDateGroupLabel(text: string) {
  return /^\d+\s*[-–]?\s*days?(?:\s+adventures?(?:\s+dates)?)?$/i.test(text);
}

function dateOption(text: string) {
  const match = text.match(/\b(\d+)\s*[-–]?\s*days?\b/i);
  return match ? `${match[1]}-day` : undefined;
}

function isDateGroupBlock(block: Block) {
  return (block.tag === "p" || block.tag === "h4") && isDateGroupLabel(block.text);
}

function readDateMonths(blocks: Block[], start: number) {
  const months: { label: string; dates: string[] }[] = [];
  let cursor = start;
  while (cursor < blocks.length && /class="when"/.test(blocks[cursor].html)) {
    const label = blocks[cursor].text;
    cursor += 1;
    const dates =
      blocks[cursor]?.tag === "ul"
        ? [...blocks[cursor].html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((item) => textOf(item[1]))
        : [];
    if (blocks[cursor]?.tag === "ul") cursor += 1;
    months.push({ label, dates });
  }
  return { months, cursor };
}

function isShortValue(block: Block) {
  if (block.tag !== "p" || isAsideNote(block) || repeatedHeading(block.text)) return false;
  if (block.text.length > 90) return false;
  const stripped = block.text.replace(/\b[ap]\.m\./gi, "").replace(/\b\d+\.\d+/g, "");
  if (/[a-z][.!?](\s|$)/i.test(stripped) && stripped.length > 40) return false;
  return true;
}

function repeatedHeading(text: string) {
  const words = text.split(" ");
  for (let i = 1; i < words.length; i += 1) {
    const left = words.slice(0, i).join(" ");
    const right = words.slice(i).join(" ");
    if (left.length > 8 && left === right) return left;
  }
  return null;
}

function styleQuote(html: string) {
  const total = html.match(/<p>/gi)?.length ?? 0;
  let index = 0;
  return html.replace(/<p>([\s\S]*?)<\/p>/gi, (full, content) => {
    const at = index;
    index += 1;
    if (total >= 3 && at === 0) return `<p class="title">${content}</p>`;
    if (at === total - 1) return `<p class="who">${content}</p>`;
    return full;
  });
}

function rank(tag: string) {
  if (tag === "h2") return 2;
  if (tag === "h3") return 3;
  if (tag === "h4") return 4;
  return 0;
}

function dropEmpty(blocks: Block[]) {
  const kept: Block[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    const level = rank(block.tag);
    if (level) {
      if (/\sclass=/.test(block.html)) {
        kept.push(block);
        continue;
      }
      let next = i + 1;
      while (next < blocks.length && blocks[next].text.length === 0) next += 1;
      const following = blocks[next];
      if (!following || (rank(following.tag) > 0 && rank(following.tag) <= level)) continue;
    }
    kept.push(block);
  }
  return kept;
}

function untilStable(blocks: Block[]) {
  let current = blocks;
  for (let pass = 0; pass < 6; pass += 1) {
    const next = dropEmpty(current);
    if (next.length === current.length) return next;
    current = next;
  }
  return current;
}

function mergeLists(blocks: Block[]) {
  const kept: Block[] = [];
  for (const block of blocks) {
    const previous = kept[kept.length - 1];
    if (block.tag === "ul" && previous?.tag === "ul" && !/class="highlights"/.test(previous.html)) {
      const html = previous.html.replace(/<\/ul>$/i, `${inner(block.html)}</ul>`);
      kept[kept.length - 1] = { tag: "ul", html, text: textOf(html) };
    } else {
      kept.push(block);
    }
  }
  return kept;
}

function keepRow(label: string, values: string[]) {
  const plain = values.map((value) => textOf(value)).join(" ");
  if (/^mileage/i.test(label) || /^length$/i.test(label)) {
    return /map|varies|\d+\s*[-–]\s*\d+/i.test(plain);
  }
  if (/^price$/i.test(label)) {
    return values.some((value) => !/^\$[\d,]+$/.test(textOf(value).replace(/\s*per person$/i, "").trim()));
  }
  return true;
}

const ROUTE_FACT =
  /^(meeting location|high point|north dome elevation|mileage and elevation gain\/loss|elevation gain(?:\/loss| & loss)?)\s*:\s*(.+)$/i;

const ROUTE_MARK: Record<string, string> = {
  meet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>`,
  high: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18.5 8.5 9l3.8 5.2L15 11l6 7.5"/><path d="M3 18.5h18"/></svg>`,
  miles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.5" cy="6.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/><path d="M8.2 8c3.2.4 3.4 7.2 6.6 7.6"/></svg>`,
};

type RouteFact = { label: string; value: string };

function routeFactKind(label: string) {
  if (/^meeting location$/i.test(label)) return "meet";
  if (/high point|elevation$/i.test(label) && !/gain|loss|mileage/i.test(label)) return "high";
  return "miles";
}

function routeFactLabel(label: string) {
  if (/^meeting location$/i.test(label)) return "Meeting location";
  if (/^high point$/i.test(label)) return "High point";
  if (/^north dome elevation$/i.test(label)) return "North Dome elevation";
  if (/^mileage and elevation gain\/loss$/i.test(label)) return "Mileage";
  if (/^elevation gain & loss$/i.test(label) || /^elevation gain\/loss$/i.test(label)) return "Elevation";
  if (/^elevation gain$/i.test(label)) return "Elevation gain";
  return label;
}

function splitRouteValue(label: string, value: string) {
  if (/mileage|elevation gain/i.test(label)) {
    const effort = value.match(/^([\d.]+(?:\s*[-–]\s*[\d.]+)?\s*miles?)\s*,\s*(.+)$/i);
    if (effort) return { primary: effort[1], meta: effort[2] };
    return { primary: value, meta: null };
  }
  const at = value.match(/^(.*?)\s+at\s+([\d,]+(?:\.\d+)?\s*[′'’])(.*)$/i);
  if (at?.[1]) return { primary: at[1], meta: `${at[2]}${at[3]}`.trim() };
  const colon = value.match(/^(.*?):\s*([\d,]+(?:\.\d+)?\s*[′'’])$/);
  if (colon?.[1]) return { primary: colon[1], meta: colon[2] };
  const trail = value.match(/^(.*[A-Za-z].*?)\s+([\d,]+(?:\.\d+)?\s*[′'’])$/);
  if (trail?.[1]) return { primary: trail[1], meta: trail[2] };
  return { primary: value, meta: null };
}

function routeFactsFrom(block: Block): RouteFact[] | null {
  if (block.tag !== "p") return null;
  const lines = inner(block.html)
    .split(/<br\s*\/?>/i)
    .map((line) => textOf(line))
    .filter(Boolean);
  if (lines.length === 0) return null;
  const facts: RouteFact[] = [];
  for (const line of lines) {
    const match = line.match(ROUTE_FACT);
    if (!match) return null;
    facts.push({ label: match[1], value: match[2].trim() });
  }
  return facts;
}

function routeFactsHtml(facts: RouteFact[]) {
  const items = facts
    .map((fact) => {
      const kind = routeFactKind(fact.label);
      const split = splitRouteValue(fact.label, fact.value);
      const meta = split.meta ? `<span class="route-meta">${escapeText(split.meta)}</span>` : "";
      return `<div><dt>${ROUTE_MARK[kind]}${escapeText(routeFactLabel(fact.label))}</dt><dd><span class="route-place">${escapeText(split.primary)}</span>${meta}</dd></div>`;
    })
    .join("");
  return `<dl class="route-facts">${items}</dl>`;
}

function specHtml(rows: { label: string; values: string[] }[], notes: string[]) {
  const items = rows
    .filter((row) => keepRow(row.label, row.values))
    .map(
      (row) =>
        `<div><dt>${escapeText(row.label.replace(/:$/, ""))}</dt><dd>${row.values.join("<br/>")}</dd></div>`,
    )
    .join("");
  const extra = notes.map((note) => `<p class="spec-note">${note}</p>`).join("");
  if (!items && !extra) return "";
  return `<dl class="spec">${items}${extra}</dl>`;
}

export type TripReview = { title: string; quote: string; who: string };

export type TripSection =
  | { kind: "html"; html: string }
  | { kind: "dates"; id: "trip-dates"; title: string; months: { label: string; dates: string[] }[]; option?: string }
  | { kind: "days"; id: "trip-days"; note: string; footer: string; days: { title: string; meta: string; html: string }[] }
  | { kind: "details"; id: "trip-details"; html: string }
  | { kind: "prepare"; id: "trip-prepare"; items: { question: string; answer: string }[] }
  | { kind: "faqs"; id: "trip-questions"; items: { question: string; answer: string }[] };

export type FormattedTrip = {
  sections: TripSection[];
  reviews: TripReview[];
  /** Where and when the group meets. Shown above Map and elevation in the itinerary, or as the first Before you go question when there is no itinerary. */
  meeting: string | null;
  /** Map and elevation profile, shown once under the itinerary heading. */
  map: { href: string; label: string } | null;
  photos: { src: string; alt: string }[];
};

function parseQuote(html: string): TripReview {
  const paragraphs = [...html.matchAll(/<p(?: class="([^"]*)")?>([\s\S]*?)<\/p>/gi)];
  let title = "";
  let who = "";
  const body: string[] = [];
  for (const paragraph of paragraphs) {
    const kind = paragraph[1] ?? "";
    if (kind.includes("title")) title = paragraph[2];
    else if (kind.includes("who")) who = textOf(paragraph[2]);
    else body.push(paragraph[2]);
  }
  return { title, quote: body.map((paragraph) => `<p>${paragraph}</p>`).join(""), who };
}

function segment(blocks: Block[]): TripSection[] {
  const sections: TripSection[] = [];
  let buffer: Block[] = [];
  const flush = () => {
    const html = buffer.map((item) => item.html).join("");
    buffer = [];
    if (html.trim()) sections.push({ kind: "html", html });
  };

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];

    if (
      block.tag === "h3" &&
      /departure dates/i.test(block.text) &&
      (/class="when"/.test(blocks[i + 1]?.html ?? "") || /class="group"/.test(blocks[i + 1]?.html ?? ""))
    ) {
      flush();
      let cursor = i + 1;
      if (/class="group"/.test(blocks[cursor]?.html ?? "")) {
        while (cursor < blocks.length && /class="group"/.test(blocks[cursor].html)) {
          const option = dateOption(blocks[cursor].text);
          cursor += 1;
          const collected = readDateMonths(blocks, cursor);
          cursor = collected.cursor;
          if (collected.months.length > 0) {
            sections.push({
              kind: "dates",
              id: "trip-dates",
              title: option ? `${block.text} · ${option}` : block.text,
              months: collected.months,
              option,
            });
          }
        }
      } else {
        const collected = readDateMonths(blocks, cursor);
        cursor = collected.cursor;
        sections.push({ kind: "dates", id: "trip-dates", title: block.text, months: collected.months });
      }
      i = cursor - 1;
      continue;
    }

    if (block.tag === "h4" && /class="day"/.test(block.html)) {
      let note = "";
      if (buffer.length && /class="note"/.test(buffer[buffer.length - 1].html)) note = buffer.pop()!.html;
      flush();
      const days: { title: string; meta: string; html: string }[] = [];
      while (i < blocks.length && blocks[i].tag === "h4" && /class="day"/.test(blocks[i].html)) {
        const title = blocks[i].text;
        const parts: string[] = [];
        let meta = "";
        i += 1;
        const takeBody = () => {
          while (
            i < blocks.length &&
            blocks[i].tag === "p" &&
            !/^other itinerary/i.test(blocks[i].text) &&
            !isItineraryAside(blocks[i].text)
          ) {
            if (/class="mileage"/.test(blocks[i].html)) {
              const line = blocks[i].text.replace(/^(today['’]s |round-trip )mileage\/elevation[^:]*:\s*/i, "");
              meta = meta ? `${meta} · ${line}` : line;
            } else {
              const total = blocks[i].text.match(/\btotal mileage:\s*([\d]+(?:\.\d+)?(?:\s*[-–—]\s*[\d]+(?:\.\d+)?)?)/i)?.[1]?.trim();
              if (total) {
                const line = /mi/i.test(total) ? total : `${total} mi`;
                meta = meta ? `${meta} · ${line}` : line;
              }
            }
            parts.push(blocks[i].html);
            i += 1;
          }
        };
        takeBody();
        while (i < blocks.length && blocks[i].tag === "h4" && !/class="day"/.test(blocks[i].html)) {
          parts.push(`<h3>${inner(blocks[i].html)}</h3>`);
          i += 1;
          takeBody();
        }
        days.push({ title, meta, html: parts.join("") });
      }
      const footerParts: string[] = [];
      while (i < blocks.length && isItineraryFooterBlock(blocks[i])) {
        if (blocks[i].tag === "p" && isClosingItineraryNote(blocks[i].text) && daysFollow(blocks, i + 1)) break;
        footerParts.push(itineraryFooterHtml(blocks[i]));
        i += 1;
      }
      sections.push({ kind: "days", id: "trip-days", note, footer: footerParts.join(""), days });
      i -= 1;
      continue;
    }

    if (/class="qa"/.test(block.html)) {
      flush();
      const items: { question: string; answer: string }[] = [];
      while (i < blocks.length && /class="qa"/.test(blocks[i].html)) {
        const question = textOf(blocks[i].html.match(/<h3>([\s\S]*?)<\/h3>/i)?.[1] ?? "");
        const answer = blocks[i].html
          .replace(/^<div class="qa">/i, "")
          .replace(/<\/div>$/i, "")
          .replace(/<h3>[\s\S]*?<\/h3>/i, "");
        items.push({ question, answer });
        i += 1;
      }
      sections.push({ kind: "faqs", id: "trip-questions", items });
      i -= 1;
      continue;
    }

    buffer.push(block);
  }
  flush();
  return sections;
}

function isAttribution(text: string) {
  return text.length < 90 && /·\s*(?:\d{1,2}\/\d{1,2}\/\d{2,4}|[A-Za-z]+\.?\s+\d{1,2},?\s+\d{4})\s*$/.test(text);
}

function reviewFrom(parts: Block[], who: Block): TripReview | null {
  if (parts.length === 0) return null;
  if (parts.length >= 2 && parts[0].text.length < 110) {
    return { title: inner(parts[0].html), quote: parts.slice(1).map((part) => part.html).join(""), who: who.text };
  }
  return { title: "", quote: parts.map((part) => part.html).join(""), who: who.text };
}

function takeReviews(blocks: Block[]) {
  const start = blocks.findIndex((block) => block.tag === "h2" && /what our clients say/i.test(block.text));
  if (start < 0) return { blocks, reviews: [] as TripReview[] };
  const reviews: TripReview[] = [];
  let end = start + 1;
  if (blocks[end]?.tag === "blockquote") {
    while (end < blocks.length && blocks[end].tag === "blockquote") {
      reviews.push(parseQuote(blocks[end].html));
      end += 1;
    }
  } else {
    const parts: Block[] = [];
    while (end < blocks.length && blocks[end].tag === "p") {
      if (isAttribution(blocks[end].text)) {
        const review = reviewFrom(parts, blocks[end]);
        if (review) reviews.push(review);
        parts.length = 0;
      } else {
        parts.push(blocks[end]);
      }
      end += 1;
    }
  }
  if (reviews.length === 0) return { blocks, reviews };
  return { blocks: blocks.slice(0, start).concat(blocks.slice(end)), reviews };
}

function faqKind(question: string) {
  const text = question.toLowerCase();
  if (/half dome|harness|cable|summit|itinerary|route|solo|never backpacked|backpacked before|how big are the/.test(text)) return "trip";
  if (/pack|gear|equipment|weight|diet|food|bathroom|shower|parking|luggage|belongings|meal|tent|provide/.test(text)) return "essentials";
  if (/cancel|payment|processing fee|booking fee|zelle|transportation|terms and conditions/.test(text)) return "general";
  return "trip";
}

function focusFaqs(sections: TripSection[]) {
  const faqs = sections.find((section) => section.kind === "faqs");
  if (!faqs || faqs.kind !== "faqs") return sections;
  const essentials: { question: string; answer: string }[] = [];
  const kept: { question: string; answer: string }[] = [];
  for (const item of faqs.items) {
    const kind = faqKind(item.question);
    if (kind === "general") continue;
    if (kind === "essentials") essentials.push(item);
    else kept.push(item);
  }
  faqs.items = kept;
  if (essentials.length === 0) return sections;
  const prepare: TripSection = { kind: "prepare", id: "trip-prepare", items: essentials };
  const detailsAt = sections.findIndex((section) => section.kind === "details");
  const at = detailsAt >= 0 ? detailsAt + 1 : sections.findIndex((section) => section.kind === "faqs");
  sections.splice(at < 0 ? sections.length : at, 0, prepare);
  return sections;
}

function shapeSections(sections: TripSection[]) {
  const shaped: TripSection[] = [];
  let seenDays = false;
  for (const section of sections) {
    if (section.kind === "days") seenDays = true;
    if (section.kind === "html") {
      const html = section.html.replace(/<section class="policy">[\s\S]*?<\/section>/gi, "").trim();
      if (!html) continue;
      if (detailLists(html).length > 0 && (seenDays || looksLikeDetails(html))) {
        const parts = splitDetailsHtml(html);
        if (parts.before) shaped.push({ kind: "html", html: parts.before });
        if (parts.details) shaped.push({ kind: "details", id: "trip-details", html: emphasizeLeads(parts.details) });
        if (parts.after) shaped.push({ kind: "html", html: parts.after });
        continue;
      }
      shaped.push({ kind: "html", html });
      continue;
    }
    shaped.push(section);
  }
  const seenDetails = new Set<string>();
  return shaped.filter((section) => {
    if (section.kind !== "details") return true;
    const key = section.html.replace(/\s+/g, " ").trim();
    if (seenDetails.has(key)) return false;
    seenDetails.add(key);
    return true;
  });
}

export function formatTripBody(html: string, tripName: string): FormattedTrip {
  let blocks = parse(spaceSentences(html));
  if (blocks.length === 0) {
    return { sections: [], reviews: [], meeting: null, map: null, photos: [] };
  }

  let removedTitle = "";
  if (blocks[0]?.tag === "h2" && (sameName(blocks[0].text, tripName) || blocks[1]?.tag === "h2")) {
    removedTitle = blocks[0].text;
    blocks.shift();
  }
  if (blocks[0]?.tag === "h2" && !/what our clients say/i.test(blocks[0].text)) {
    blocks[0] = { tag: "p", html: `<p class="dek" id="trip-story">${inner(blocks[0].html)}</p>`, text: blocks[0].text };
  }

  blocks = blocks.filter((block, index) => {
    if (index > 3 || block.tag !== "ul") return true;
    const items = [...block.html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)];
    return !(items.length === 1 && /national park$/i.test(textOf(items[0][1])));
  });

  let gallery: Block | null = null;
  const galleryAt = blocks.findIndex((block) => block.tag === "div" && /class="gallery"/.test(block.html));
  if (galleryAt >= 0) gallery = blocks.splice(galleryAt, 1)[0];

  let meeting: string | null = null;
  let map: { href: string; label: string } | null = null;
  const next: Block[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];

    if (/^trip highlights:?$/i.test(block.text)) {
      const chips: string[] = [];
      let cursor = i + 1;
      while (cursor < blocks.length && blocks[cursor].tag === "h4") {
        chips.push(inner(blocks[cursor].html));
        cursor += 1;
      }
      if (chips.length > 0) {
        next.push({
          tag: "ul",
          html: `<ul class="highlights">${chips.map((chip) => `<li>${chip}</li>`).join("")}</ul>`,
          text: textOf(chips.join(" ")),
        });
        i = cursor - 1;
        continue;
      }
    }

    if (labelOf(block)) {
      const rows: { label: string; values: string[] }[] = [];
      const notes: string[] = [];
      let cursor = i;
      while (cursor < blocks.length) {
        if (isAsideNote(blocks[cursor])) {
          notes.push(inner(blocks[cursor].html));
          cursor += 1;
          continue;
        }
        if (!labelOf(blocks[cursor])) break;
        const label = labelOf(blocks[cursor]) ?? "";
        cursor += 1;
        const values: string[] = [];
        while (
          cursor < blocks.length &&
          !labelOf(blocks[cursor]) &&
          !isAsideNote(blocks[cursor]) &&
          isShortValue(blocks[cursor])
        ) {
          if (!/^check availability/i.test(blocks[cursor].text) && !/\bbook now$/i.test(blocks[cursor].text)) {
            values.push(inner(blocks[cursor].html));
          }
          cursor += 1;
        }
        if (/^per person$/i.test(label) && values.length === 0 && rows.length > 0) {
          const previous = rows[rows.length - 1];
          const last = previous.values.length - 1;
          previous.values[last] = `${previous.values[last]} <span class="per">per person</span>`;
        } else if (values.length > 0) {
          rows.push({ label, values });
        }
      }
      while (
        cursor < blocks.length &&
        blocks[cursor].tag === "p" &&
        (/^check availability/i.test(blocks[cursor].text) || /\bbook now$/i.test(blocks[cursor].text))
      ) {
        cursor += 1;
      }
      const places = rows.filter((row) => /departure|departs from|meeting|pickup/i.test(row.label));
      if (places.length > 0) {
        meeting = places
          .map((row) => {
            const where = row.values.map((value) => textOf(value)).filter(Boolean).join(" · ");
            if (!where) return "";
            if (places.length === 1) return where;
            return `${/pickup/i.test(row.label) ? "Pickup" : "Departs"} ${where}`;
          })
          .filter(Boolean)
          .join(" · ");
      }
      for (const row of rows) {
        for (const value of row.values) {
          const href = firstHref(value);
          if (href && /caltopo\.com|alltrails\.com|gaiagps\.com/i.test(href)) map = { href, label: "Map and elevation" };
        }
      }
      const kept = rows.filter((row) => !/mileage|length|duration|price|cost|per person|departure|departs from|meeting|pickup/i.test(row.label));
      const lines = [
        ...notes.map((note) => `<p>${note}</p>`),
        ...kept.map((row) => `<p><strong>${escapeText(row.label)}</strong> ${row.values.join(" · ")}</p>`),
      ];
      if (lines.length > 0) next.push({ tag: "p", html: lines.join(""), text: textOf(lines.join(" ")) });
      i = cursor - 1;
      continue;
    }

    if (
      (block.tag === "h2" || block.tag === "h3") &&
      (similarName(block.text, tripName) || (removedTitle && similarName(block.text, removedTitle))) &&
      !introducesItinerary(blocks, i)
    ) {
      continue;
    }

    const repeated = block.tag === "p" ? repeatedHeading(block.text) : null;
    if (repeated) {
      const follow = blocks[i + 1];
      if (/risk-free booking|lifetime credit|free date changes/i.test(repeated) && follow?.tag === "p") {
        next.push({
          tag: "section",
          html: `<section class="policy"><h3>${escapeText(repeated)}</h3><p>${inner(follow.html)}</p></section>`,
          text: `${repeated} ${follow.text}`,
        });
        i += 1;
      } else {
        next.push({ tag: "h3", html: `<h3>${escapeText(repeated)}</h3>`, text: repeated });
      }
      continue;
    }

    if (/^check availability/i.test(block.text) || /^book now$/i.test(block.text)) continue;
    if (/^yosemite 2025 update/i.test(block.text)) continue;
    if (isPermitCopy(block.text)) continue;
    if (block.tag === "p" && isMapPointer(block.text)) {
      const href = firstHref(block.html);
      if (href) {
        map = { href, label: "Map and elevation" };
        continue;
      }
    }

    if (block.tag === "h3" && /^join us for a guided tour$/i.test(block.text)) {
      let cursor = i + 1;
      while (cursor < blocks.length && blocks[cursor].tag === "p" && blocks[cursor].text.length < 80) cursor += 1;
      i = cursor - 1;
      continue;
    }

    if (block.tag === "p" && /mileage\/elevation/i.test(block.text)) {
      next.push({ tag: "p", html: `<p class="mileage">${inner(block.html)}</p>`, text: block.text });
      continue;
    }

    if (block.tag === "p" && isClosingItineraryNote(block.text)) {
      next.push({ tag: "p", html: `<p class="note">${inner(block.html)}</p>`, text: block.text });
      continue;
    }

    if (block.tag === "p" && /^(note|other):/i.test(block.text) && !/<(strong|b)\b/i.test(inner(block.html))) {
      const html = inner(block.html).replace(/^(Note|Other):/i, "<strong>$1:</strong>");
      next.push({ tag: "p", html: `<p>${html}</p>`, text: block.text });
      continue;
    }

    if (block.tag === "p") {
      const facts = routeFactsFrom(block);
      if (facts) {
        const collected = [...facts];
        let cursor = i + 1;
        while (cursor < blocks.length) {
          const more = routeFactsFrom(blocks[cursor]);
          if (!more) break;
          collected.push(...more);
          cursor += 1;
        }
        const html = routeFactsHtml(collected);
        next.push({ tag: "dl", html, text: collected.map((fact) => `${fact.label}: ${fact.value}`).join(" ") });
        i = cursor - 1;
        continue;
      }
    }

    if (block.tag === "h4" && /^day \d+/i.test(block.text)) {
      next.push({ tag: "h4", html: `<h4 class="day">${inner(block.html)}</h4>`, text: block.text });
      continue;
    }

    if (block.tag === "p") {
      const day = dayLead(block.text);
      if (day) {
        next.push({ tag: "h4", html: `<h4 class="day">${escapeText(day.title)}</h4>`, text: day.title });
        if (day.rest) next.push({ tag: "p", html: `<p>${escapeText(day.rest)}</p>`, text: day.rest });
        continue;
      }
    }

    if (block.tag === "h3" && /risk-free booking|lifetime credit|free date changes/i.test(block.text) && blocks[i + 1]?.tag === "p") {
      const copy = blocks[i + 1];
      next.push({
        tag: "section",
        html: `<section class="policy"><h3>${inner(block.html)}</h3><p>${inner(copy.html)}</p></section>`,
        text: `${block.text} ${copy.text}`,
      });
      i += 1;
      continue;
    }

    if (block.tag === "h4" && /departure dates|retreat dates/i.test(block.text)) {
      next.push({
        tag: block.tag,
        html: `<${block.tag} class="when">${inner(block.html)}</${block.tag}>`,
        text: block.text,
      });
      continue;
    }

    if (isDateGroupBlock(block)) {
      next.push({ tag: "h4", html: `<h4 class="group">${escapeText(block.text)}</h4>`, text: block.text });
      continue;
    }

    if (isBannerTitle(block)) {
      next.push({ tag: "h3", html: `<h3>${escapeText(block.text)}</h3>`, text: block.text });
      continue;
    }

    if (block.tag === "h3" && block.text.endsWith("?")) {
      const chunk = [block];
      let cursor = i + 1;
      while (cursor < blocks.length && blocks[cursor].tag !== "h2" && blocks[cursor].tag !== "h3") {
        chunk.push(blocks[cursor]);
        cursor += 1;
      }
      const body = mergeLists(chunk.slice(1))
        .map((item) => item.html)
        .join("");
      next.push({ tag: "div", html: `<div class="qa">${block.html}${body}</div>`, text: textOf(block.html + body) });
      i = cursor - 1;
      continue;
    }

    if (block.tag === "blockquote") {
      const quote = styleQuote(block.html);
      next.push({ tag: "blockquote", html: quote, text: block.text });
      continue;
    }

    next.push(block);
  }

  const out = mergeLists(untilStable(next));
  if (gallery) out.push(gallery);
  let photos: { src: string; alt: string }[] = [];
  const photoAt = out.findIndex((block) => block.tag === "div" && /class="gallery"/.test(block.html));
  if (photoAt >= 0) {
    const [shot] = out.splice(photoAt, 1);
    photos = [...shot.html.matchAll(/<img\b([^>]*)>/gi)]
      .map(([, attrs]) => ({
        src: /src="([^"]+)"/i.exec(attrs)?.[1] ?? "",
        alt: /alt="([^"]*)"/i.exec(attrs)?.[1] ?? "",
      }))
      .filter((photo) => photo.src);
  }
  const pulled = takeReviews(out);
  const sections = focusFaqs(shapeSections(segment(pulled.blocks))).map((section) => {
    if (section.kind === "html" || section.kind === "details") return { ...section, html: sentenceHeadingsInHtml(section.html) };
    if (section.kind === "days") {
      return {
        ...section,
        note: sentenceHeadingsInHtml(section.note),
        footer: sentenceHeadingsInHtml(section.footer),
        days: section.days.map((day) => ({ ...day, title: sentenceHeading(day.title), html: sentenceHeadingsInHtml(day.html) })),
      };
    }
    if (section.kind === "dates") return { ...section, title: sentenceHeading(section.title) };
    if (section.kind === "faqs" || section.kind === "prepare") {
      return { ...section, items: section.items.map((item) => ({ ...item, question: sentenceHeading(item.question) })) };
    }
    return section;
  });
  const story = sections.find((section) => section.kind === "html");
  if (story?.kind === "html" && !story.html.includes('id="trip-story"')) {
    story.html = story.html.replace('<ul class="highlights">', '<ul class="highlights" id="trip-story">');
  }
  return { sections, reviews: pulled.reviews, meeting, map, photos };
}

export type FaqGroup = { id: string; title: string; items: { question: string; answer: string }[] };

function foldLabel(value: string) {
  return value.toLowerCase().replace(/s\b/g, "").replace(/[^a-z0-9]+/g, "");
}

const SMALL_WORDS = new Set(["a", "an", "the", "and", "or", "but", "for", "nor", "on", "at", "to", "from", "by", "of", "in", "with", "as", "if"]);

function readableTitle(text: string) {
  const letters = text.replace(/[^A-Za-z]/g, "");
  if (letters.length < 2 || letters !== letters.toUpperCase()) return text;
  return text.toLowerCase().replace(/[a-z0-9]+(?:['’][a-z0-9]+)*/g, (word, offset, full) => {
    const before = full.slice(0, offset);
    const startsSentence =
      offset === 0 || (/[.!?]\s*$/.test(before) && !/\b(?:inc|mr|mrs|ms|dr|st|jr|sr|vs)\.\s*$/i.test(before));
    const isLast = !/[a-z]/i.test(full.slice(offset + word.length));
    if (/^i(?:['’]|$)/.test(word)) return `I${word.slice(1)}`;
    if (!startsSentence && !isLast && SMALL_WORDS.has(word)) return word;
    return word.charAt(0).toUpperCase() + word.slice(1);
  });
}

function isSectionIndex(text: string, titles: string[]) {
  if (titles.length < 2) return false;
  let rest = foldLabel(text);
  for (const title of titles) {
    const token = foldLabel(title);
    if (!token || !rest.includes(token)) return false;
    rest = rest.replace(token, "");
  }
  return rest.length < 8;
}

export function formatFaqBody(html: string): { intro: string; groups: FaqGroup[] } {
  const blocks = parse(spaceSentences(html));
  const titles = blocks.filter((block) => block.tag === "h2" && !/^faq$/i.test(block.text)).map((block) => block.text);
  const intro: string[] = [];
  const groups: FaqGroup[] = [];
  let group: FaqGroup | null = null;
  let question = "";
  let parts: string[] = [];

  const flushQuestion = () => {
    if (group && question) group.items.push({ question, answer: parts.join("") });
    question = "";
    parts = [];
  };

  for (const block of blocks) {
    if (block.tag === "h2") {
      flushQuestion();
      if (/^faq$/i.test(block.text)) continue;
      group = {
        id: block.text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        title: sentenceHeading(block.text),
        items: [],
      };
      groups.push(group);
      continue;
    }
    if (block.tag === "h3") {
      flushQuestion();
      question = sentenceHeading(readableTitle(block.text));
      continue;
    }
    if (question && group) {
      parts.push(block.html);
      continue;
    }
    if (!isSectionIndex(block.text, titles)) intro.push(block.html);
  }
  flushQuestion();
  return { intro: intro.join(""), groups: groups.filter((item) => item.items.length > 0) };
}
