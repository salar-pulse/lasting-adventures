"use client";

import { BlogFaqPicker } from "@/components/admin/blog-faq-picker";
import { ControlButton } from "@/components/admin/control-icons";
import { Tip } from "@/components/admin/tip";
import { fieldClass, hintClass, secondaryButton } from "@/components/admin/ui";
import { openingLead, readLine, writeLine, type LineMark } from "@/lib/lead-in";
import type { SiteFaq } from "@/lib/site-faqs";
import { useEffect, useState } from "react";

type Mark = { phrase: string; href: string; bold: boolean };
type ListItem = { text: string; lead: string; plain: boolean; marks: LineMark[] };
type FaqItem = { question: string; answer: string; catalogId?: string };

function Note({ tips, text }: { tips: boolean; text: string }) {
  return tips ? <Tip text={text} /> : <span className={hintClass}>{text}</span>;
}
type Piece =
  | { id: string; type: "paragraph"; text: string; marks: Mark[] }
  | { id: string; type: "heading"; text: string; level: 2 | 3 | 4 }
  | { id: string; type: "list"; ordered: boolean; items: ListItem[] }
  | { id: string; type: "image"; src: string; alt: string }
  | { id: string; type: "video"; url: string; title: string }
  | { id: string; type: "faq"; items: FaqItem[] };

function uid() {
  return `p-${Math.random().toString(36).slice(2, 9)}`;
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function embedUrl(value: string) {
  const match = value.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/);
  if (match) return `https://www.youtube.com/embed/${match[1]}`;
  if (value.startsWith("https://") || value.startsWith("http://")) return value;
  return "";
}

function marksIn(element: Element): Mark[] {
  const marks: Mark[] = [];
  for (const node of element.querySelectorAll("a, strong, b")) {
    const parent = node.parentElement;
    const markParent = parent && parent !== element ? parent.closest("a, strong, b") : null;
    const linkInsideBold = node.tagName === "A" && (markParent?.tagName === "STRONG" || markParent?.tagName === "B");
    if (markParent && !linkInsideBold) continue;
    const phrase = node.textContent?.replace(/\s+/g, " ").trim() ?? "";
    if (!phrase) continue;
    const href = node.tagName === "A" ? (node.getAttribute("href")?.trim() ?? "") : "";
    const bold = node.tagName === "STRONG" || node.tagName === "B";
    marks.push({ phrase, href, bold });
  }
  return marks;
}

function paragraphFrom(element: Element): Piece {
  return { id: uid(), type: "paragraph", text: element.textContent?.replace(/\s+/g, " ").trim() ?? "", marks: marksIn(element) };
}

function classList(element: Element) {
  return (element.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
}

function htmlToPieces(html: string, lift = false): Piece[] {
  if (typeof DOMParser === "undefined" || !html.trim()) return [{ id: uid(), type: "paragraph", text: "", marks: [] }];
  const doc = new DOMParser().parseFromString(`<div id="pieces">${html}</div>`, "text/html");
  const root = doc.getElementById("pieces");
  const pieces: Piece[] = [];
  const consume = (element: Element) => {
    const tag = element.tagName.toLowerCase();
    if (tag === "p") {
      pieces.push(paragraphFrom(element));
      return;
    }
    if (tag === "h2" || tag === "h3" || tag === "h4") {
      pieces.push({ id: uid(), type: "heading", text: element.textContent?.trim() ?? "", level: Number(tag.slice(1)) as 2 | 3 | 4 });
      return;
    }
    if (tag === "ul" || tag === "ol") {
      const items = [...element.querySelectorAll(":scope > li")].map((item) => readLine(item.innerHTML, item.getAttribute("class") ?? "", false));
      pieces.push({ id: uid(), type: "list", ordered: tag === "ol", items: items.length ? items : [{ text: "", lead: "", plain: false, marks: [] }] });
      return;
    }
    if (tag === "img") {
      pieces.push({ id: uid(), type: "image", src: element.getAttribute("src") ?? "", alt: element.getAttribute("alt") ?? "" });
      return;
    }
    if (tag === "iframe") {
      pieces.push({ id: uid(), type: "video", url: element.getAttribute("src") ?? "", title: element.getAttribute("title") ?? "" });
      return;
    }
    if (tag === "div" && classList(element).includes("qa")) {
      const heading = [...element.children].find((child) => child.tagName === "H3" || child.tagName === "H2");
      const question = heading?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      const body = [...element.children].find((child) => classList(child).includes("qa-body"));
      const answer = (body ? body.innerHTML : [...element.children].filter((child) => child !== heading).map((child) => child.outerHTML).join("")).trim();
      const catalogId = element.getAttribute("data-catalog")?.trim() ?? "";
      if (question) pieces.push({ id: uid(), type: "faq", items: [{ question, answer: answer || "<p></p>", ...(catalogId && /^[a-z0-9-]+$/.test(catalogId) ? { catalogId } : {}) }] });
      return;
    }
    if (tag === "div" || tag === "blockquote" || tag === "figure") {
      const frame = element.querySelector("iframe");
      if (frame && element.children.length <= 2) {
        consume(frame);
        return;
      }
      for (const child of element.children) consume(child);
      return;
    }
    if (element.textContent?.trim()) pieces.push(paragraphFrom(element));
  };
  if (root && root.children.length === 0 && root.textContent?.trim()) {
    pieces.push({ id: uid(), type: "paragraph", text: root.textContent.replace(/\s+/g, " ").trim(), marks: [] });
  }
  for (const child of root?.children ?? []) consume(child);
  const lifted = lift ? liftFaqs(pieces) : pieces;
  const merged = mergeFaqs(lifted);
  return merged.length ? merged : [{ id: uid(), type: "paragraph", text: "", marks: [] }];
}

function faqTitle(text: string) {
  return /^(faqs?|faq['’]s|questions|questions people ask)$/i.test(text.trim());
}

function questionParagraph(piece: Piece) {
  if (piece.type !== "paragraph") return "";
  const text = piece.text.trim();
  if (!text.endsWith("?")) return "";
  return piece.marks.some((mark) => mark.bold && mark.phrase.trim() === text) ? text : "";
}

function liftFaqs(pieces: Piece[]) {
  const next: Piece[] = [];
  let index = 0;
  while (index < pieces.length) {
    const piece = pieces[index];
    if (!piece || piece.type !== "heading" || !faqTitle(piece.text)) {
      if (piece) next.push(piece);
      index += 1;
      continue;
    }
    index += 1;
    const items: FaqItem[] = [];
    const intro: Piece[] = [];
    while (index < pieces.length) {
      const current = pieces[index];
      if (!current) break;
      if (current.type === "heading" && current.level === 2 && !faqTitle(current.text)) break;
      if (current.type === "heading" && faqTitle(current.text)) {
        index += 1;
        continue;
      }
      const lead = questionParagraph(current);
      const headed = current.type === "heading" && current.level >= 3 && current.text.trim().endsWith("?");
      if (lead || headed) {
        const question = lead || (current.type === "heading" ? current.text.trim() : "");
        index += 1;
        const answerParts: Piece[] = [];
        while (index < pieces.length) {
          const follow = pieces[index];
          if (!follow || questionParagraph(follow) || follow.type === "heading") break;
          answerParts.push(follow);
          index += 1;
        }
        const answer = piecesToHtml(answerParts);
        if (question && answer) items.push({ question, answer });
        continue;
      }
      if (items.length === 0) {
        intro.push(current);
        index += 1;
        continue;
      }
      break;
    }
    if (items.length) {
      next.push(...intro, { id: uid(), type: "faq", items });
    } else {
      next.push(piece, ...intro);
    }
  }
  return next;
}

function mergeFaqs(pieces: Piece[]) {
  const next: Piece[] = [];
  for (const piece of pieces) {
    const previous = next[next.length - 1];
    if (piece.type === "faq" && previous?.type === "faq") {
      previous.items.push(...piece.items);
      continue;
    }
    next.push(piece);
  }
  return next;
}

function applyMarks(text: string, marks: Mark[]) {
  let html = escapeHtml(text);
  for (const mark of marks) {
    const phrase = mark.phrase.trim();
    if (!phrase) continue;
    const safe = escapeHtml(phrase);
    if (!html.includes(safe)) continue;
    let wrapped = safe;
    if (mark.href.trim()) wrapped = `<a href="${escapeHtml(mark.href.trim())}">${wrapped}</a>`;
    if (mark.bold) wrapped = `<strong>${wrapped}</strong>`;
    html = html.replace(safe, wrapped);
  }
  return html;
}

function piecesToHtml(pieces: Piece[]) {
  return pieces
    .map((piece) => {
      if (piece.type === "paragraph") {
        if (!piece.text.trim() && piece.marks.length === 0) return "";
        return `<p>${applyMarks(piece.text, piece.marks)}</p>`;
      }
      if (piece.type === "heading") {
        if (!piece.text.trim()) return "";
        return `<h${piece.level}>${escapeHtml(piece.text.trim())}</h${piece.level}>`;
      }
      if (piece.type === "list") {
        const items = piece.items.filter((item) => item.text.trim() || item.lead.trim());
        if (items.length === 0) return "";
        const tag = piece.ordered ? "ol" : "ul";
        return `<${tag}>${items.map((item) => writeLine(item)).join("")}</${tag}>`;
      }
      if (piece.type === "faq") {
        return piece.items
          .filter((item) => item.question.trim())
          .map((item) => {
            const catalog = item.catalogId && /^[a-z0-9-]+$/.test(item.catalogId) ? ` data-catalog="${item.catalogId}"` : "";
            return `<div class="qa"${catalog}><h3>${escapeHtml(item.question.trim())}</h3><div class="qa-body">${item.answer.trim() || "<p></p>"}</div></div>`;
          })
          .join("");
      }
      if (piece.type === "image") {
        if (!piece.src.trim()) return "";
        return `<img src="${escapeHtml(piece.src.trim())}" alt="${escapeHtml(piece.alt.trim())}">`;
      }
      const src = embedUrl(piece.url);
      if (!src) return "";
      return `<div><iframe src="${escapeHtml(src)}" title="${escapeHtml(piece.title.trim() || "Trip video")}" loading="lazy" allowfullscreen></iframe></div>`;
    })
    .filter(Boolean)
    .join("");
}

function blank(type: Piece["type"]): Piece {
  if (type === "heading") return { id: uid(), type, text: "", level: 3 };
  if (type === "list") return { id: uid(), type, ordered: false, items: [{ text: "", lead: "", plain: false, marks: [] }] };
  if (type === "image") return { id: uid(), type, src: "", alt: "" };
  if (type === "video") return { id: uid(), type, url: "", title: "" };
  if (type === "faq") return { id: uid(), type, items: [{ question: "", answer: "<p></p>" }] };
  return { id: uid(), type: "paragraph", text: "", marks: [] };
}

export function normalizeBlockHtml(html: string) {
  return piecesToHtml(htmlToPieces(html, true));
}

export function ArticleField({ html, media }: { html: string; media: { name: string; url: string }[] }) {
  const [value, setValue] = useState(html);
  return (
    <>
      <input type="hidden" name="article" value={value} />
      <PieceEditor html={html} media={media} onChange={setValue} />
    </>
  );
}

export function PieceEditor({
  html,
  media,
  onChange,
  suggestLeads = false,
  faqBlocks = false,
  faqCatalog = [],
  tips = true,
}: {
  html: string;
  media: { name: string; url: string }[];
  onChange: (html: string) => void;
  suggestLeads?: boolean;
  faqBlocks?: boolean;
  faqCatalog?: SiteFaq[];
  tips?: boolean;
}) {
  const [pieces, setPieces] = useState<Piece[] | null>(null);
  useEffect(() => {
    const next = htmlToPieces(html, faqBlocks);
    setPieces(
      suggestLeads
        ? next.map((piece) =>
            piece.type === "list"
              ? { ...piece, items: piece.items.map((item) => (item.plain || item.lead.trim() ? item : { ...item, lead: openingLead(item.text) })) }
              : piece,
          )
        : next,
    );
  }, [suggestLeads, faqBlocks]);

  function commit(next: Piece[]) {
    setPieces(next);
    onChange(piecesToHtml(next));
  }

  if (!pieces) return <div className="grid gap-3" />;
  const items = pieces;

  function update(id: string, piece: Piece) {
    commit(items.map((item) => (item.id === id ? piece : item)));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const current = next[index];
    const other = next[target];
    if (!current || !other) return;
    next[index] = other;
    next[target] = current;
    commit(next);
  }

  return (
    <div className="grid gap-3">
      {pieces.map((piece, index) => (
        <article key={piece.id} className="grid gap-2 rounded-2xl border border-line bg-paper p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-auto text-xs font-semibold uppercase tracking-[0.12em] text-moss">{label(piece)}</span>
            <ControlButton label="Move up" name="up" disabled={index === 0} onClick={() => move(index, -1)} />
            <ControlButton label="Move down" name="down" disabled={index === pieces.length - 1} onClick={() => move(index, 1)} />
            <ControlButton label="Remove" name="remove" onClick={() => commit(pieces.filter((item) => item.id !== piece.id))} />
          </div>
          <PieceFields piece={piece} media={media} suggestLeads={suggestLeads} faqCatalog={faqCatalog} tips={tips} onChange={(next) => update(piece.id, next)} />
        </article>
      ))}
      <div className="flex flex-wrap gap-2">
        {(["paragraph", "heading", "list", "image", "video", ...(faqBlocks ? (["faq"] as const) : [])] as const).map((type) => (
          <button key={type} type="button" className={secondaryButton} onClick={() => commit([...pieces, blank(type)])}>
            Add {label(blank(type)).toLowerCase()}
          </button>
        ))}
      </div>
    </div>
  );
}

function label(piece: Piece) {
  if (piece.type === "paragraph") return "Paragraph";
  if (piece.type === "heading") return "Heading";
  if (piece.type === "list") return piece.ordered ? "Numbered list" : "Bullet list";
  if (piece.type === "image") return "Picture";
  if (piece.type === "faq") return "Questions";
  return "Video";
}

function PieceFields({
  piece,
  media,
  suggestLeads = false,
  faqCatalog = [],
  tips = true,
  onChange,
}: {
  piece: Piece;
  media: { name: string; url: string }[];
  suggestLeads?: boolean;
  faqCatalog?: SiteFaq[];
  tips?: boolean;
  onChange: (piece: Piece) => void;
}) {
  if (piece.type === "faq" && faqCatalog.length) {
    return (
      <BlogFaqPicker
        catalog={faqCatalog}
        items={piece.items}
        onChange={(items) =>
          onChange({
            ...piece,
            items: items.map((item) => ({
              question: item.question,
              answer: item.answer || "<p></p>",
              ...(item.catalogId ? { catalogId: item.catalogId } : {}),
            })),
          })
        }
        answerEditor={(item, _index, updateAnswer) => <PieceEditor html={item.answer || "<p></p>"} media={media} tips={tips} onChange={updateAnswer} />}
      />
    );
  }
  if (piece.type === "faq") {
    return (
      <>
        {piece.items.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-xl border border-line p-2">
            <input
              value={item.question}
              onChange={(event) => onChange({ ...piece, items: piece.items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, question: event.target.value } : entry)) })}
              placeholder="Question"
              className={fieldClass}
            />
            <PieceEditor
              html={item.answer}
              media={media}
              tips={tips}
              onChange={(answer) => onChange({ ...piece, items: piece.items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, answer } : entry)) })}
            />
            <button type="button" className="justify-self-start text-sm text-clay" onClick={() => onChange({ ...piece, items: piece.items.filter((_, itemIndex) => itemIndex !== index) })}>
              Remove question
            </button>
          </div>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => onChange({ ...piece, items: [...piece.items, { question: "", answer: "<p></p>" }] })}>
          Add a question
        </button>
        <Note tips={tips} text="These questions show in the story, and search engines can read them as FAQs." />
      </>
    );
  }
  if (piece.type === "paragraph") {
    return (
      <>
        <textarea value={piece.text} onChange={(event) => onChange({ ...piece, text: event.target.value })} rows={3} placeholder="Write the sentence" className={fieldClass} />
        {piece.marks.map((mark, index) => (
          <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-center">
            <input
              value={mark.phrase}
              onChange={(event) => onChange({ ...piece, marks: piece.marks.map((item, itemIndex) => (itemIndex === index ? { ...item, phrase: event.target.value } : item)) })}
              placeholder="Words to mark"
              className={fieldClass}
            />
            <input
              value={mark.href}
              onChange={(event) => onChange({ ...piece, marks: piece.marks.map((item, itemIndex) => (itemIndex === index ? { ...item, href: event.target.value } : item)) })}
              placeholder="Link address, if it is a link"
              className={fieldClass}
            />
            <label className="flex items-center gap-1 text-sm text-forest">
              <input
                type="checkbox"
                checked={mark.bold}
                onChange={(event) => onChange({ ...piece, marks: piece.marks.map((item, itemIndex) => (itemIndex === index ? { ...item, bold: event.target.checked } : item)) })}
              />
              Bold
            </label>
            <ControlButton label="Remove" name="remove" onClick={() => onChange({ ...piece, marks: piece.marks.filter((_, itemIndex) => itemIndex !== index) })} />
          </div>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => onChange({ ...piece, marks: [...piece.marks, { phrase: "", href: "", bold: false }] })}>
          Add a link or bold phrase
        </button>
        <Note tips={tips} text="The words have to appear in the paragraph. A link address makes them a link. Bold leaves them as emphasis." />
      </>
    );
  }
  if (piece.type === "heading") {
    return (
      <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
        <select value={piece.level} onChange={(event) => onChange({ ...piece, level: Number(event.target.value) as 2 | 3 | 4 })} className={fieldClass}>
          <option value={2}>Large</option>
          <option value={3}>Medium</option>
          <option value={4}>Small</option>
        </select>
        <input value={piece.text} onChange={(event) => onChange({ ...piece, text: event.target.value })} placeholder="Heading" className={fieldClass} />
      </div>
    );
  }
  if (piece.type === "list") {
    const showLead = suggestLeads || piece.items.some((item) => item.lead.trim() || item.plain);
    return (
      <>
        <label className="flex items-center gap-2 text-sm text-forest">
          <input type="checkbox" checked={piece.ordered} onChange={(event) => onChange({ ...piece, ordered: event.target.checked })} />
          Number the items
        </label>
        {showLead ? <Note tips={tips} text="Bold opening is the first words of a line. They show in bold on the page. Clear a line’s opening to leave that line plain." /> : null}
        {piece.items.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-xl border border-line p-2">
            {showLead ? (
              <label className="grid gap-1 text-sm text-forest">
                Bold opening
                <input
                  value={item.lead}
                  onChange={(event) =>
                    onChange({
                      ...piece,
                      items: piece.items.map((entry, itemIndex) =>
                        itemIndex === index ? { ...entry, lead: event.target.value, plain: event.target.value.trim() === "" } : entry,
                      ),
                    })
                  }
                  placeholder="First words of the line"
                  className={fieldClass}
                />
              </label>
            ) : null}
            <div className="flex items-start gap-2">
              <textarea
                value={item.text}
                onChange={(event) => onChange({ ...piece, items: piece.items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, text: event.target.value } : entry)) })}
                placeholder="Line"
                rows={2}
                className={fieldClass}
              />
              <ControlButton label="Remove" name="remove" onClick={() => onChange({ ...piece, items: piece.items.filter((_, itemIndex) => itemIndex !== index) })} />
            </div>
            {item.marks.map((mark, markIndex) => (
              <div key={markIndex} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <input
                  value={mark.phrase}
                  onChange={(event) =>
                    onChange({
                      ...piece,
                      items: piece.items.map((entry, itemIndex) =>
                        itemIndex === index ? { ...entry, marks: entry.marks.map((link, linkIndex) => (linkIndex === markIndex ? { ...link, phrase: event.target.value } : link)) } : entry,
                      ),
                    })
                  }
                  placeholder="Linked words"
                  className={fieldClass}
                />
                <input
                  value={mark.href}
                  onChange={(event) =>
                    onChange({
                      ...piece,
                      items: piece.items.map((entry, itemIndex) =>
                        itemIndex === index ? { ...entry, marks: entry.marks.map((link, linkIndex) => (linkIndex === markIndex ? { ...link, href: event.target.value } : link)) } : entry,
                      ),
                    })
                  }
                  placeholder="Link address"
                  className={fieldClass}
                />
                <ControlButton
                  label="Remove link"
                  name="remove"
                  onClick={() =>
                    onChange({
                      ...piece,
                      items: piece.items.map((entry, itemIndex) =>
                        itemIndex === index ? { ...entry, marks: entry.marks.filter((_, linkIndex) => linkIndex !== markIndex) } : entry,
                      ),
                    })
                  }
                />
              </div>
            ))}
            <button
              type="button"
              className="text-sm font-semibold text-pine"
              onClick={() =>
                onChange({
                  ...piece,
                  items: piece.items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, marks: [...entry.marks, { phrase: "", href: "" }] } : entry)),
                })
              }
            >
              Add a link
            </button>
          </div>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => onChange({ ...piece, items: [...piece.items, { text: "", lead: "", plain: showLead, marks: [] }] })}>
          Add a line
        </button>
      </>
    );
  }
  if (piece.type === "image") {
    return (
      <>
        <input value={piece.src} onChange={(event) => onChange({ ...piece, src: event.target.value })} placeholder="Picture address" className={fieldClass} />
        {media.length > 0 ? (
          <select value="" onChange={(event) => event.target.value && onChange({ ...piece, src: event.target.value })} className={fieldClass}>
            <option value="">Or choose from Pictures</option>
            {media.map((item) => (
              <option key={item.url} value={item.url}>
                {item.name}
              </option>
            ))}
          </select>
        ) : null}
        <input value={piece.alt} onChange={(event) => onChange({ ...piece, alt: event.target.value })} placeholder="Alt text" className={fieldClass} />
        <Note tips={tips} text="Describe the picture for search and for people who cannot see it." />
      </>
    );
  }
  return (
    <>
      <input value={piece.url} onChange={(event) => onChange({ ...piece, url: event.target.value })} placeholder="YouTube address" className={fieldClass} />
      <input value={piece.title} onChange={(event) => onChange({ ...piece, title: event.target.value })} placeholder="Video title" className={fieldClass} />
    </>
  );
}
