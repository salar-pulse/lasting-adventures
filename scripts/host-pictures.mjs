import fs from "fs";
import path from "path";
function pictureFileName(uploadsPath) {
  const pathOnly = (uploadsPath.split("?")[0] ?? "").replace(/-\d+x\d+(?=\.\w+$)/i, "");
  let decoded = pathOnly;
  try {
    decoded = decodeURIComponent(pathOnly);
  } catch {
    decoded = pathOnly;
  }
  const extMatch = decoded.match(/(\.(?:jpe?g|png|gif|webp))$/i);
  const rawExt = (extMatch?.[1] ?? ".jpg").toLowerCase();
  const ext = rawExt === ".jpeg" ? ".jpg" : rawExt;
  const stem = decoded
    .slice(0, extMatch ? -extMatch[1].length : undefined)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
  if (!stem) return null;
  return `${stem}${ext}`;
}


const root = process.cwd();
const contentDir = path.join(root, "src/content");
const destDir = path.join(root, "public/pictures");
const hostedList = path.join(contentDir, "hosted-pictures.json");
const urlPattern = /https?:\/\/[^"'\\\s>]+\/wp-content\/uploads\/([^"'\\\s>]+)/gi;

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name);
    if (fs.statSync(file).isDirectory()) walk(file, files);
    else if (/\.(html|json|ts)$/.test(name)) files.push(file);
  }
  return files;
}

function unsized(value) {
  return value.replace(/-\d+x\d+(?=\.\w+(?:\?|$))/i, "").split("?")[0] ?? value;
}

const jobs = new Map();
function add(host, uploadsPath) {
  if (uploadsPath.includes("$") || uploadsPath.includes("{") || uploadsPath.includes("}")) return;
  const clean = unsized(uploadsPath.replace(/&amp;/g, "&"));
  const name = pictureFileName(clean);
  if (!name) return;
  const key = `${host}|${clean}`;
  if (jobs.has(name) && jobs.get(name).key !== key) throw new Error(`Two pictures would share ${name}`);
  jobs.set(name, { host, uploadsPath: clean, name, key });
}

for (const file of walk(contentDir)) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(urlPattern)) {
    const host = new URL(match[0].replace(/&amp;/g, "&")).host.replace(/^www\./, "");
    add(host, match[1]);
  }
  for (const match of text.matchAll(/shot\("([^"]+)"\)/g)) add("lastingadventures.org", match[1]);
}

fs.mkdirSync(destDir, { recursive: true });
const names = [...jobs.keys()];
let copied = 0;
let skipped = 0;
const failed = [];

async function download(name) {
  const job = jobs.get(name);
  const dest = path.join(destDir, name);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    skipped += 1;
    return true;
  }
  const url = `https://${job.host}/wp-content/uploads/${job.uploadsPath}`;
  try {
    const response = await fetch(url, { redirect: "follow" });
    if (!response.ok) {
      failed.push(`${response.status} ${url}`);
      return false;
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 32 || bytes.length > 20 * 1024 * 1024) {
      failed.push(`size ${bytes.length} ${url}`);
      return false;
    }
    fs.writeFileSync(dest, bytes);
    copied += 1;
    return true;
  } catch (error) {
    failed.push(`${error instanceof Error ? error.message : "error"} ${url}`);
    return false;
  }
}

const queue = [...names];
const workers = Array.from({ length: 8 }, async () => {
  while (queue.length) {
    const name = queue.shift();
    if (name) await download(name);
  }
});
await Promise.all(workers);

const ready = names.filter((name) => fs.existsSync(path.join(destDir, name)) && fs.statSync(path.join(destDir, name)).size > 0);
const readySet = new Set(ready);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

let rewritten = 0;
for (const file of walk(contentDir)) {
  if (file.endsWith("hosted-pictures.json")) continue;
  let text = fs.readFileSync(file, "utf8");
  const original = text;
  for (const name of ready) {
    const job = jobs.get(name);
    const local = `/pictures/${name}`;
    const full = `https://${job.host}/wp-content/uploads/${job.uploadsPath}`;
    const stem = job.uploadsPath.replace(/\.(?:jpe?g|png|gif|webp)$/i, "");
    const ext = job.uploadsPath.match(/\.(?:jpe?g|png|gif|webp)$/i)?.[0] ?? "";
    const sized = new RegExp(`${escapeRegExp(`https://${job.host}/wp-content/uploads/${stem}`)}-\\d+x\\d+${escapeRegExp(ext)}(?:\\?[^"'\\\\\\s]*)?`, "gi");
    text = text.replaceAll(full, local).replace(sized, local);
    const www = full.replace("https://", "https://www.");
    text = text.replaceAll(www, local);
  }
  if (text !== original) {
    fs.writeFileSync(file, text);
    rewritten += 1;
  }
}

fs.writeFileSync(hostedList, `${JSON.stringify(ready, null, 2)}\n`);
console.log(JSON.stringify({ found: names.length, copied, skipped, ready: ready.length, failed: failed.length, rewritten, readySet: readySet.size }, null, 2));
if (failed.length) console.log(failed.slice(0, 30).join("\n"));
