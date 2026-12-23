import { Icon, type IconName } from "@/components/icon";
import { XolaBook } from "@/components/xola-book";
import { datesYear, permitStatus } from "@/lib/departure-note";
import type { TripDate } from "@/lib/trip-layout";
import { departureIso } from "@/lib/xola-departures";
import type { ReactNode } from "react";

export { SectionNav } from "@/components/section-nav";

const summary =
  "flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden";

export function SectionMark({ name }: { name: IconName }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-pine text-paper">
      <Icon name={name} className="h-6 w-6" />
    </span>
  );
}

export function SectionHeading({ id, icon, children, ruled = true }: { id?: string; icon: IconName; children: ReactNode; ruled?: boolean }) {
  return (
    <h2 id={id} className={`flex scroll-mt-[calc(var(--site-header,6.5rem)+4.5rem)] items-center gap-3 font-serif text-2xl tracking-tight text-ink ${ruled ? "trip-rule mt-12 pt-8" : "mt-8"}`}>
      <SectionMark name={icon} />
      {children}
    </h2>
  );
}

export function Accordion({
  variant,
  items,
  openIds,
  highlightId,
  onToggle,
}: {
  variant: "faq" | "day";
  items: { id?: string; title: ReactNode; meta?: ReactNode; body: ReactNode }[];
  openIds?: ReadonlySet<string>;
  highlightId?: string;
  onToggle?: (id: string, open: boolean) => void;
}) {
  return (
    <div className={variant === "faq" ? "mt-4 overflow-hidden rounded-2xl border border-line bg-card" : "mt-2 border-t border-line"}>
      {items.map((item, index) => {
        const controlled = openIds != null && item.id;
        const highlighted = Boolean(item.id && highlightId === item.id);
        return (
        <details
          key={item.id ?? index}
          id={item.id}
          className={`group relative scroll-mt-48 ${variant === "faq" ? "border-b border-line last:border-b-0" : "border-b border-line"} ${highlighted ? "bg-gold/25 shadow-[inset_3px_0_0_#e2a423]" : ""}`}
          {...(controlled ? { open: openIds.has(item.id!) } : variant === "day" && index === 0 ? { open: true } : {})}
          onToggle={
            controlled && onToggle
              ? (event) => onToggle(item.id!, event.currentTarget.open)
              : undefined
          }
        >
          {variant === "day" && index < items.length - 1 ? (
            <span className="absolute bottom-0 left-[13px] top-11 w-px bg-line" aria-hidden />
          ) : null}
          <summary className={`${summary} ${variant === "faq" ? "px-4 py-3.5" : "relative py-3"}`}>
            {variant === "day" ? (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pine text-xs font-bold text-paper">
                {dayNumber(typeof item.title === "string" ? item.title : "", index)}
              </span>
            ) : null}
            <span className={`min-w-0 flex-1 text-ink ${variant === "day" ? "font-semibold" : "font-serif text-lg leading-snug"}`}>
              {item.title}
              {item.meta ? <span className="mt-0.5 block text-sm font-normal text-muted">{item.meta}</span> : null}
            </span>
            <Icon name="chevron" className="chevron h-4 w-4 shrink-0 text-muted transition-transform" />
          </summary>
          <div className={variant === "faq" ? "px-4 pb-4" : "pb-4 pl-10"}>{item.body}</div>
        </details>
        );
      })}
    </div>
  );
}

export function DateList({
  id,
  title,
  months,
  bookHref,
  experienceId,
  seller,
  permittedThrough,
  seats,
}: {
  id?: string;
  title: string;
  months: { label: string; dates: TripDate[] }[];
  bookHref?: string;
  experienceId?: string;
  seller?: string;
  permittedThrough?: string | null;
  seats?: Readonly<Record<string, number>>;
}) {
  const year = datesYear(title);
  return (
    <section id={id} className="mt-10 scroll-mt-[calc(var(--site-header,6.5rem)+4.5rem)]">
      <h2 className="trip-rule pt-8 font-serif text-2xl tracking-tight text-ink">{datesHeading(title)}</h2>
      <div className="mt-6 space-y-8">
        {months.map((month, index) => (
          <div key={`${month.label}-${index}`}>
            <div className="flex items-center justify-between gap-3 border-b border-line pb-2">
              <h3 className="font-serif text-2xl tracking-tight text-ink">{monthHeading(month.label)}</h3>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {month.dates.length} {month.dates.length === 1 ? "departure" : "departures"}
              </p>
            </div>
            <ul>
              {month.dates.map((date, dateIndex) => {
                const iso = departureIso(date.when, year);
                const open = iso && seats && Object.prototype.hasOwnProperty.call(seats, iso) ? seats[iso] : undefined;
                return (
                <DateRow
                  key={`${date.when}-${dateIndex}`}
                  raw={date.when}
                  note={date.note}
                  bookHref={bookHref}
                  experienceId={experienceId}
                  seller={seller}
                  year={year}
                  monthLabel={month.label}
                  permittedThrough={permittedThrough}
                  seats={open}
                />
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function dayNumber(title: string, index: number) {
  return title.match(/\bday\s+(\d+)\b/i)?.[1] ?? String(index + 1);
}

function datesHeading(title: string) {
  const year = title.match(/\b(?:19|20)\d{2}\b/)?.[0];
  const length = title.match(/\b(\d+)\s*[-–]?\s*day\b/i)?.[1];
  if (year && length) return `${year} ${length}-day departures`;
  if (year) return `${year} departures`;
  return title.replace(/\s*by month\s*/i, " ").replace(/\s+/g, " ").trim();
}

function monthHeading(label: string) {
  return label.replace(/\s*(departure|retreat) dates\s*/i, " ").replace(/\s+/g, " ").trim();
}

function DateRow({
  raw,
  note,
  bookHref,
  experienceId,
  seller,
  year,
  monthLabel,
  permittedThrough,
  seats,
}: {
  raw: string;
  note: string | null;
  bookHref?: string;
  experienceId?: string;
  seller?: string;
  year: number | null;
  monthLabel: string;
  permittedThrough?: string | null;
  seats?: number;
}) {
  const parsed = parseDeparture(raw);
  const soldOut = typeof seats === "number" ? seats <= 0 : (parsed?.soldOut ?? /sold out/i.test(raw));
  const label = parsed ? departureLabel(parsed) : raw.replace(/sorry,?\s*sold out/i, "").trim();
  const notes = rowNotes(raw, note, monthLabel, year, permittedThrough, seats);
  const arrival = parsed && year ? isoDate(year, parsed.startMonth, parsed.startDay) : undefined;
  const bookClass = "shrink-0 rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-ink hover:bg-[#efb43a]";
  return (
    <li className="flex items-center gap-3 border-b border-line py-3 text-sm">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${soldOut ? "bg-line text-muted" : "bg-pine text-paper"}`}>
        <Icon name={soldOut ? "calendar" : "calendar-check"} className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className={soldOut ? "text-muted" : "font-medium text-ink"}>{label}</p>
        {notes.length > 0 ? <p className="mt-0.5 text-xs text-muted">{notes.join(" · ")}</p> : null}
      </div>
      {soldOut ? (
        <span className="shrink-0 text-xs font-semibold text-clay">Sold out</span>
      ) : experienceId && seller ? (
        <XolaBook experienceId={experienceId} seller={seller} arrival={arrival} label="Book" className={bookClass} inline />
      ) : bookHref ? (
        <a href={bookHref} className={bookClass}>
          Book
        </a>
      ) : null}
    </li>
  );
}

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

function monthNumber(name: string) {
  return MONTHS[name.slice(0, 3).toLowerCase()] ?? 0;
}

function isoDate(year: number, month: string, day: number) {
  const value = monthNumber(month);
  if (!value || !day) return undefined;
  return `${year}-${String(value).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function rowNotes(
  raw: string,
  note: string | null,
  monthLabel: string,
  year: number | null,
  permittedThrough: string | null | undefined,
  seats?: number,
) {
  const notes: string[] = [];
  if (note !== null) {
    const custom = note.trim();
    if (custom) notes.push(custom);
  } else {
    const status = permitStatus(raw, year, permittedThrough);
    if (status) notes.push(status);
  }
  if (/\bcoastal\b/i.test(monthLabel)) notes.push("Coastal");
  else if (/\bmountain\b/i.test(monthLabel)) notes.push("Mountain");
  const extra = extraNote(raw);
  if (extra) notes.push(extra);
  const spaces = typeof seats === "number" ? (seats > 0 ? seats : null) : remainingSpaces(raw);
  const alreadyCounted = notes.some((item) => /\d+\s+(?:spaces?|spots?)\s+(?:left|remain)/i.test(item));
  if (!alreadyCounted && spaces != null && spaces > 0) notes.push(`${spaces} ${spaces === 1 ? "space" : "spaces"} left`);
  return notes;
}

function extraNote(raw: string) {
  let text = raw.replace(/sorry,?\s*sold out/gi, "");
  text = text.replace(/\d+\s+(?:spaces?|spots?)\s+(?:left|remain(?:ing)?)/gi, "");
  text = text.replace(
    /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+[A-Za-z]+\.?\s+\d+(?:st|nd|rd|th)?(?:\s*[–—-]\s*(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+[A-Za-z]+\.?\s+\d+(?:st|nd|rd|th)?)?/i,
    "",
  );
  text = text.replace(/^[\s,.;:–—-]+|[\s,.;:–—-]+$/g, "").replace(/\s+/g, " ").trim();
  if (text.length < 3 || text.length > 80) return "";
  return text;
}

function departureLabel(parsed: NonNullable<ReturnType<typeof parseDeparture>>) {
  const start = `${parsed.startWeekday}, ${parsed.startMonth.slice(0, 3)} ${parsed.startDay}`;
  if (!parsed.endDay) return start;
  const end = `${parsed.endWeekday}, ${parsed.endMonth.slice(0, 3)} ${parsed.endDay}`;
  return `${start} – ${end}`;
}

function remainingSpaces(raw: string) {
  const match = /(\d+)\s+(?:spaces?|spots?)\s+(?:left|remain)/i.exec(raw);
  return match ? Number(match[1]) : null;
}

function parseDeparture(raw: string) {
  const soldOut = /sold out/i.test(raw);
  const range =
    /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+([A-Za-z]+)\s+(\d+)(?:st|nd|rd|th)?\s*[–—-]\s*(Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+([A-Za-z]+)\s+(\d+)/i.exec(
      raw,
    );
  if (range) {
    return {
      startWeekday: range[1],
      startMonth: range[2],
      startDay: Number(range[3]),
      endWeekday: range[4],
      endMonth: range[5],
      endDay: Number(range[6]),
      soldOut,
    };
  }
  const single = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+([A-Za-z]+)\s+(\d+)/i.exec(raw);
  if (!single) return null;
  return {
    startWeekday: single[1],
    startMonth: single[2],
    startDay: Number(single[3]),
    endWeekday: "",
    endMonth: "",
    endDay: 0,
    soldOut,
  };
}
