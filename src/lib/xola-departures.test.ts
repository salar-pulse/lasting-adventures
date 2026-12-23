import { departureIso, formatDeparture, monthsFromDepartures, openSeats, planDepartureSync, seasonWindows } from "./xola-departures";
import type { TripLayout } from "./trip-layout";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

function layout(dates: { when: string; note: string | null }[], title = "2027 departures"): TripLayout {
  return {
    meeting: "",
    mapHref: "",
    mapLabel: "",
    modules: [{ id: "dates", hidden: false, type: "dates", title, months: [{ label: "May", dates }] }],
  };
}

const may = { when: "Fri, May 28th – Mon, May 31st", note: "Call the office" };
const june = { when: "Sun, June 6th – Wed, June 9th", note: "" };

const kept = planDepartureSync({
  previous: layout([may, june]),
  submitted: layout([may]),
  xolaDates: ["2027-05-28", "2027-06-06", "2027-06-20", "2028-06-04", "2026-06-04"],
  durationDays: 4,
  today: "2026-12-12",
});

const mayRow = kept.layout.modules[0].type === "dates" ? kept.layout.modules[0].months.flatMap((month) => month.dates) : [];
assert(mayRow.length === 2, `expected May 28 and the new June 20, got ${mayRow.map((date) => date.when).join(" | ")}`);
assert(mayRow[0].when === may.when, "existing date wording changed");
assert(mayRow[0].note === "Call the office", "existing note was replaced");
assert(mayRow[1].note === null, "a date added from Xola should start with no note");
assert(mayRow[1].when.includes("June 20"), `new date was ${mayRow[1].when}`);
assert(!kept.dates.includes("2027-06-06"), "a departure removed here should leave Xola");
assert(kept.dates.includes("2028-06-04"), "a later season on Xola should stay there");
assert(kept.dates.includes("2026-06-04"), "a past Xola date should stay there");
assert(kept.added === 1, `expected one added date, got ${kept.added}`);

const cleared = planDepartureSync({
  previous: layout([may]),
  submitted: layout([{ ...may, note: "" }]),
  xolaDates: ["2027-05-28"],
  durationDays: 4,
  today: "2026-12-12",
});
const clearedRow = cleared.layout.modules[0].type === "dates" ? cleared.layout.modules[0].months[0].dates[0] : null;
assert(clearedRow?.note === "", "clearing a note should stick");
assert(cleared.changed === false, "an unchanged date list should not rewrite Xola");

assert(departureIso("Fri, May 28th – Mon, May 31st", 2027) === "2027-05-28", "start date");
assert(formatDeparture("2027-05-28", 4)?.when === "Fri, May 28th – Mon, May 31st", "formatted range");
assert(openSeats([9]) === 9, "open seats");
assert(openSeats([0]) === 0, "sold out");

const windows = seasonWindows(2027);
assert(windows[0]?.start === "2027-01-01", "season starts in January");
assert(windows.at(-1)?.end === "2027-12-31", "season ends in December");
assert(windows.every((window) => window.start <= window.end), "season windows stay in order");

const liveMonths = monthsFromDepartures(["2027-06-13", "2027-07-11", "2027-08-01"], 6, { "2027-08-01": "Call the office" });
assert(liveMonths.map((month) => month.label).join(",") === "June,July,August", "live dates group by month");
assert(liveMonths[0]?.dates[0]?.when === "Sun, June 13th – Fri, June 18th", "6-day range");
assert(liveMonths[2]?.dates[0]?.note === "Call the office", "matching notes stay on the live date");

console.log("xola departure notes stayed put");
