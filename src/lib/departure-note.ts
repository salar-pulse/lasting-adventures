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

function stamp(year: number, month: string, day: number) {
  const value = monthNumber(month);
  if (!value || !day) return null;
  return Date.UTC(year, value - 1, day);
}

function parseLongDate(value: string) {
  const match = /([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})/.exec(value);
  if (!match) return null;
  const month = monthNumber(match[1]);
  if (!month) return null;
  return Date.UTC(Number(match[3]), month - 1, Number(match[2]));
}

function startOf(when: string) {
  const match = /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+([A-Za-z]+)\s+(\d+)/i.exec(when);
  if (!match) return null;
  return { month: match[1], day: Number(match[2]) };
}

export function datesYear(title: string) {
  const year = title.match(/\b(?:19|20)\d{2}\b/)?.[0];
  return year ? Number(year) : null;
}

/** The permit line a departure shows until someone writes a note for that date. */
export function permitStatus(when: string, year: number | null, permittedThrough: string | null | undefined) {
  if (!year || !permittedThrough) return "";
  const start = startOf(when);
  if (!start) return "";
  const from = stamp(year, start.month, start.day);
  const limit = parseLongDate(permittedThrough);
  if (from == null || limit == null) return "";
  return from <= limit ? "Fully permitted" : "Permit pending";
}
