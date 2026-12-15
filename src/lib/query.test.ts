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

console.log("search keeps the words it recognizes");
