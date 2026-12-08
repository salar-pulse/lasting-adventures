"use client";

import { ControlButton } from "@/components/admin/control-icons";
import { fieldClass, hintClass, secondaryButton } from "@/components/admin/ui";
import { useEffect, useState } from "react";

type Mark = { phrase: string; href: string; bold: boolean };
type ListItem = { text: string; href: string; phrase: string };
type Piece =
  | { id: string; type: "paragraph"; text: string; marks: Mark[] }
  | { id: string; type: "heading"; text: string; level: 2 | 3 | 4 }
  | { id: string; type: "list"; ordered: boolean; items: ListItem[] }
  | { id: string; type: "image"; src: string; alt: string }
  | { id: string; type: "video"; url: string; title: string };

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
    if (parent && parent !== element && (parent.closest("a, strong, b") || parent.tagName === "A" || parent.tagName === "STRONG" || parent.tagName === "B")) continue;
    const phrase = node.textContent?.replace(/\s+/g, " ").trim() ?? "";
    if (!phrase) continue;
    const link = node.tagName === "A" ? node : node.querySelector("a");
    const href = link?.getAttribute("href")?.trim() ?? "";
    const bold = node.tagName !== "A" || Boolean(node.closest("strong, b") && node.parentElement !== element);
    marks.push({ phrase, href, bold: node.tagName === "STRONG" || node.tagName === "B" || bold });
  }
  return marks;
}

function paragraphFrom(element: Element): Piece {
  return { id: uid(), type: "paragraph", text: element.textContent?.replace(/\s+/g, " ").trim() ?? "", marks: marksIn(element) };
}

function htmlToPieces(html: string): Piece[] {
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
      const items = [...element.querySelectorAll(":scope > li")].map((item) => {
        const text = item.textContent?.replace(/\s+/g, " ").trim() ?? "";
        const link = item.querySelector("a");
        const phrase = link?.textContent?.replace(/\s+/g, " ").trim() ?? "";
        return { text, href: link?.getAttribute("href")?.trim() ?? "", phrase: phrase && phrase !== text ? phrase : "" };
      });
      pieces.push({ id: uid(), type: "list", ordered: tag === "ol", items: items.length ? items : [{ text: "", href: "", phrase: "" }] });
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
  return pieces.length ? pieces : [{ id: uid(), type: "paragraph", text: "", marks: [] }];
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
        const items = piece.items.filter((item) => item.text.trim());
        if (items.length === 0) return "";
        const body = items
          .map((item) => {
            const text = escapeHtml(item.text.trim());
            const href = item.href.trim();
            const phrase = item.phrase.trim();
            if (href && phrase && text.includes(escapeHtml(phrase))) return `<li>${text.replace(escapeHtml(phrase), `<a href="${escapeHtml(href)}">${escapeHtml(phrase)}</a>`)}</li>`;
            return `<li>${href ? `<a href="${escapeHtml(href)}">${text}</a>` : text}</li>`;
          })
          .join("");
        const tag = piece.ordered ? "ol" : "ul";
        return `<${tag}>${body}</${tag}>`;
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
  if (type === "list") return { id: uid(), type, ordered: false, items: [{ text: "", href: "", phrase: "" }] };
  if (type === "image") return { id: uid(), type, src: "", alt: "" };
  if (type === "video") return { id: uid(), type, url: "", title: "" };
  return { id: uid(), type: "paragraph", text: "", marks: [] };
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

export function PieceEditor({ html, media, onChange }: { html: string; media: { name: string; url: string }[]; onChange: (html: string) => void }) {
  const [pieces, setPieces] = useState<Piece[] | null>(null);
  useEffect(() => {
    setPieces(htmlToPieces(html));
  }, []);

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
          <PieceFields piece={piece} media={media} onChange={(next) => update(piece.id, next)} />
        </article>
      ))}
      <div className="flex flex-wrap gap-2">
        {(["paragraph", "heading", "list", "image", "video"] as const).map((type) => (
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
  return "Video";
}

function PieceFields({ piece, media, onChange }: { piece: Piece; media: { name: string; url: string }[]; onChange: (piece: Piece) => void }) {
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
        <span className={hintClass}>The words have to appear in the paragraph. A link address makes them a link. Bold leaves them as emphasis.</span>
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
    return (
      <>
        <label className="flex items-center gap-2 text-sm text-forest">
          <input type="checkbox" checked={piece.ordered} onChange={(event) => onChange({ ...piece, ordered: event.target.checked })} />
          Number the items
        </label>
        {piece.items.map((item, index) => (
          <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <input
              value={item.text}
              onChange={(event) => onChange({ ...piece, items: piece.items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, text: event.target.value } : entry)) })}
              placeholder="Item"
              className={fieldClass}
            />
            <input
              value={item.phrase}
              onChange={(event) => onChange({ ...piece, items: piece.items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, phrase: event.target.value } : entry)) })}
              placeholder="Linked words, if only part of the item"
              className={fieldClass}
            />
            <input
              value={item.href}
              onChange={(event) => onChange({ ...piece, items: piece.items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, href: event.target.value } : entry)) })}
              placeholder="Link address, optional"
              className={fieldClass}
            />
            <ControlButton label="Remove" name="remove" onClick={() => onChange({ ...piece, items: piece.items.filter((_, itemIndex) => itemIndex !== index) })} />
          </div>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => onChange({ ...piece, items: [...piece.items, { text: "", href: "", phrase: "" }] })}>
          Add an item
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
        <span className={hintClass}>Describe the picture for search and for people who cannot see it.</span>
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
