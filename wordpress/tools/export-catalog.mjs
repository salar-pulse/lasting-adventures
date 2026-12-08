/**
 * Read the Next.js content files and write a catalog the WordPress
 * importer can load. Does not modify anything under src/.
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("../../node_modules/typescript/lib/typescript.js");

const repo = path.resolve(import.meta.dirname, "../..");
const content = path.join(repo, "src/content");
const outDir = path.join(repo, "wordpress/plugin/data");
const longformOut = path.join(outDir, "longform");

function loadTs(file) {
  const source = fs.readFileSync(file, "utf8").replace(/import\s+type\s+[\s\S]*?;\s*/g, "");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: file,
  }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(`(function (exports, module) {\n${compiled}\n})`, { exports: module.exports, module })(module.exports, module);
  return module.exports;
}

const destinations = ["yosemite", "olympic", "joshua-tree", "sequoia", "lassen"];
const types = ["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"];
const areas = ["", "valley", "glacier-point", "tioga", "hetch-hetchy"];
const audiences = ["adults", "youth", "teens", "families", "women", "groups"];
const domain = { destination: destinations, type: types, area: areas, halfDome: [false, true], audience: audiences };

function inferRule(match) {
  const rows = [];
  for (const destination of destinations) {
    for (const type of types) {
      for (const area of areas) {
        for (const halfDome of [false, true]) {
          for (const audience of audiences) {
            const trip = { destination, type, area: area || undefined, halfDome, audience: [audience], status: "published" };
            if (match(trip)) rows.push({ destination, type, area, halfDome, audience });
          }
        }
      }
    }
  }
  const rule = {};
  for (const field of Object.keys(domain)) {
    const values = [...new Set(rows.map((row) => row[field]))];
    if (values.length === domain[field].length) continue;
    rule[field] = field === "halfDome" && values.length === 1 ? values[0] : values;
  }
  return rule;
}

function ruleMatches(trip, rule) {
  if (rule.destination && !rule.destination.includes(trip.destination)) return false;
  if (rule.type && !rule.type.includes(trip.type)) return false;
  if (rule.area && !rule.area.includes(trip.area || "")) return false;
  if (rule.audience && !(trip.audience || []).some((item) => rule.audience.includes(item))) return false;
  if (typeof rule.halfDome === "boolean" && Boolean(trip.halfDome) !== rule.halfDome) return false;
  return true;
}

const site = loadTs(path.join(content, "site.ts"));
const orgFile = loadTs(path.join(content, "org.ts"));
const trips = JSON.parse(fs.readFileSync(path.join(content, "trips.json"), "utf8"));
const longform = JSON.parse(fs.readFileSync(path.join(content, "longform/index.json"), "utf8"));

const mismatches = [];
const collections = site.collections.map((collection) => {
  const rule = inferRule(collection.match);
  const expected = trips.filter((trip) => trip.status === "published" && collection.match(trip)).map((trip) => trip.id).sort();
  const actual = trips.filter((trip) => trip.status === "published" && ruleMatches(trip, rule)).map((trip) => trip.id).sort();
  const same = expected.join() === actual.join();
  if (!same) mismatches.push(collection.path);
  return {
    path: collection.path,
    title: collection.title,
    seoTitle: collection.seoTitle,
    description: collection.description,
    kicker: collection.kicker ?? "",
    paragraphs: collection.paragraphs,
    empty: collection.empty,
    rule: same ? rule : { tripIds: expected },
  };
});

fs.mkdirSync(longformOut, { recursive: true });
for (const entry of longform) {
  fs.copyFileSync(path.join(content, "longform", entry.file), path.join(longformOut, entry.file));
}

function loadStudioReviews() {
  const root = process.env.CMS_DATA_DIR?.trim() || path.join(repo, "data");
  const file = path.join(root, "cms.json");
  if (!fs.existsSync(file)) return undefined;
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!parsed || typeof parsed !== "object" || !parsed.googleReviews) return undefined;
    return parsed.googleReviews;
  } catch {
    return undefined;
  }
}

const googleReviews = loadStudioReviews();
const catalog = {
  generatedFrom: "src/content",
  ...(googleReviews ? { googleReviews } : {}),
  org: orgFile.org,
  bookingPolicies: orgFile.bookingPolicies,
  destinations: site.destinations,
  nav: site.nav,
  resourceLinks: site.resourceLinks,
  difficultyCopy: site.difficultyCopy,
  trips,
  pages: site.pages,
  collections,
  longform,
};

fs.writeFileSync(path.join(outDir, "catalog.json"), JSON.stringify(catalog));
const bytes = fs.statSync(path.join(outDir, "catalog.json")).size;
console.log(`Wrote catalog.json (${bytes} bytes), ${collections.length} collections, ${longform.length} stories.`);
if (mismatches.length) {
  console.log("Collection rules that fell back to trip ids:");
  for (const item of mismatches) console.log(`  ${item}`);
} else {
  console.log("Every collection rule matches the published catalog.");
}
