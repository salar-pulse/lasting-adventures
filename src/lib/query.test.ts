import { filterTrips } from "./query";
import type { Trip } from "./types";
import catalog from "../content/trips.json";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

const trips = catalog as Trip[];

function names(query: string) {
  return filterTrips(trips, { q: query }).map((trip) => trip.name);
}

const halfDome = names("Half Dome");
const backpackingHalfDome = names("Backpacking Half Dome");
const overnight = names("Half Dome Overnight");
const snowshoe = names("Overnight");

assert(halfDome.length > 0, "Half Dome should match");
assert(backpackingHalfDome.length > 0, "Backpacking Half Dome should match");
assert(backpackingHalfDome.every((name) => halfDome.includes(name)), "a full backpacking match should stay inside Half Dome");
assert(!backpackingHalfDome.includes("Half Dome in a Day"), "Backpacking Half Dome should leave out the day hike");
assert(overnight.includes("Glacier Point to Half Dome"), `Half Dome Overnight missed the backpack: ${overnight.join(", ")}`);
assert(overnight.includes("Half Dome in a Day"), `Half Dome Overnight should still keep the day hike: ${overnight.join(", ")}`);
assert(!overnight.includes("Overnight Snowshoe"), "the snowshoe shares only one word, so it should not outrank Half Dome");
assert(snowshoe.includes("Overnight Snowshoe"), "Overnight on its own should still find the snowshoe");
assert(names("zzzzqqqq").length === 0, "an unknown phrase should stay empty");
assert(filterTrips(trips, { q: "Half Dome Overnight", type: "winter" }).length === 0, "a winter filter should not invent a weaker match");

const entering8 = filterTrips(trips, { type: "youth-camp", grade: "8" }).map((trip) => trip.name);
const entering9 = filterTrips(trips, { type: "youth-camp", grade: "9" }).map((trip) => trip.name);
const entering6 = filterTrips(trips, { type: "youth-camp", grade: "6" }).map((trip) => trip.name);
assert(entering6.includes("6-Day Young Adventurers"), "entering 6th should include Young Adventurers");
assert(!entering6.includes("6-Day High Country Adventure"), "entering 6th should leave out teen high-country camps");
assert(entering8.includes("6-Day Young Adventurers"), "entering 8th should still include Young Adventurers");
assert(entering8.includes("5-Day Joshua Tree Youth Adventure"), "entering 8th should include Joshua Tree");
assert(!entering8.includes("6-Day High Country Adventure"), "entering 8th should leave out camps that start at 9th");
assert(entering9.includes("6-Day High Country Adventure"), "entering 9th should include teen high-country camps");
assert(entering9.includes("5-Day Joshua Tree Youth Adventure"), "entering 9th should include Joshua Tree");
assert(!entering9.includes("6-Day Young Adventurers"), "entering 9th should leave out Young Adventurers");
assert(filterTrips(trips, { q: "entering 8" }).some((trip) => trip.name === "5-Day Joshua Tree Youth Adventure"), "search should recognize an entering grade");

console.log("search keeps the words it recognizes");
