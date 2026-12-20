const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

function dataRoot() {
  return process.env.CMS_DATA_DIR?.trim() || path.join(process.cwd(), "data");
}

function readJson(file) {
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function jsonValue(value) {
  if (value == null) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

function emptyStore() {
  return {
    trips: {},
    org: {},
    pages: {},
    articles: {},
    placement: {},
    knowledge: { excluded: [], sources: [] },
    media: { folders: [], files: {} },
    posts: {},
    googleReviews: { updatedAt: null, reviews: [] },
    tripadvisorReviews: {},
    homepage: null,
    tripLayouts: {},
    pageLayouts: {},
    redirects: {},
    theme: null,
    xolaCatalog: null,
    alerts: [],
    landings: {},
    secondaries: {},
    menus: null,
  };
}

async function connect() {
  return mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: "utf8mb4",
    ssl: { minVersion: "TLSv1.2" },
  });
}

async function applySchema(conn) {
  const sql = fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
  const statements = sql
    .split(/;\s*\n/)
    .map((statement) => statement.trim())
    .filter(Boolean);
  for (const statement of statements) await conn.query(statement);
}

async function replacePages(conn, site, pages) {
  await conn.query("DELETE FROM pages WHERE site = ?", [site]);
  const rows = Object.entries(pages || {});
  for (const [pagePath, page] of rows) {
    await conn.query(
      `INSERT INTO pages (site, path, title, seo_title, description, kicker, paragraphs_json, blocks_json, created)
       VALUES (?, ?, ?, ?, ?, ?, CAST(? AS JSON), CAST(? AS JSON), ?)`,
      [
        site,
        pagePath,
        page.title ?? "",
        page.seoTitle ?? "",
        page.description ?? "",
        page.kicker || null,
        page.paragraphs ? JSON.stringify(page.paragraphs) : null,
        page.blocks ? JSON.stringify(page.blocks) : null,
        page.created ? 1 : 0,
      ],
    );
  }
}

async function replaceArticles(conn, site, articles) {
  await conn.query("DELETE FROM page_articles WHERE site = ?", [site]);
  for (const [articlePath, html] of Object.entries(articles || {})) {
    if (typeof html !== "string") continue;
    await conn.query("INSERT INTO page_articles (site, path, html) VALUES (?, ?, ?)", [site, articlePath, html]);
  }
}

async function replacePlacements(conn, site, placement) {
  await conn.query("DELETE FROM placements WHERE site = ?", [site]);
  for (const [placementPath, entry] of Object.entries(placement || {})) {
    await conn.query(
      `INSERT INTO placements (site, path, sitemap, sort_order, hidden, parent_path, section, sub_label)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        site,
        placementPath,
        entry.sitemap == null ? null : entry.sitemap ? 1 : 0,
        Number.isInteger(entry.order) ? entry.order : null,
        entry.hidden == null ? null : entry.hidden ? 1 : 0,
        entry.parent || null,
        entry.section || null,
        entry.sub || null,
      ],
    );
  }
}

async function replacePosts(conn, site, posts) {
  await conn.query("DELETE FROM blog_posts WHERE site = ?", [site]);
  for (const [slug, post] of Object.entries(posts || {})) {
    await conn.query("INSERT INTO blog_posts (site, slug, body) VALUES (?, ?, CAST(? AS JSON))", [site, slug, JSON.stringify(post)]);
  }
}

async function replaceSetting(conn, site, name, body) {
  if (body == null) {
    await conn.query("DELETE FROM site_settings WHERE site = ? AND name = ?", [site, name]);
    return;
  }
  await conn.query(
    `INSERT INTO site_settings (site, name, body) VALUES (?, ?, CAST(? AS JSON))
     ON DUPLICATE KEY UPDATE body = VALUES(body)`,
    [site, name, JSON.stringify(body)],
  );
}

async function replaceTrips(conn, trips, layouts) {
  await conn.query("DELETE FROM trips");
  for (const [id, trip] of Object.entries(trips || {})) {
    await conn.query("INSERT INTO trips (id, body) VALUES (?, CAST(? AS JSON))", [id, JSON.stringify(trip)]);
  }
  await conn.query("DELETE FROM trip_layouts");
  for (const [id, layout] of Object.entries(layouts || {})) {
    await conn.query("INSERT INTO trip_layouts (trip_id, body) VALUES (?, CAST(? AS JSON))", [id, JSON.stringify(layout)]);
  }
}

async function saveStore(conn, site, store) {
  await conn.beginTransaction();
  try {
    await replacePages(conn, site, store.pages);
    await replaceArticles(conn, site, store.articles);
    await replacePlacements(conn, site, store.placement);
    await replacePosts(conn, site, store.posts);
    await replaceSetting(conn, site, "knowledge", store.knowledge);
    await replaceSetting(conn, site, "page_layouts", store.pageLayouts || {});
    await replaceSetting(conn, site, "redirects", store.redirects || {});
    await replaceSetting(conn, site, "alerts", store.alerts || []);
    await replaceSetting(conn, site, "landings", store.landings || {});
    await replaceSetting(conn, site, "secondaries", store.secondaries || {});
    await replaceSetting(conn, site, "menus", store.menus || null);
    if (site === "com") {
      await replaceTrips(conn, store.trips, store.tripLayouts);
      await replaceSetting(conn, site, "org", store.org || {});
      await replaceSetting(conn, site, "media", store.media || { folders: [], files: {} });
      await replaceSetting(conn, site, "google_reviews", store.googleReviews);
      await replaceSetting(conn, site, "tripadvisor_reviews", store.tripadvisorReviews);
      await replaceSetting(conn, site, "homepage", store.homepage);
      await replaceSetting(conn, site, "theme", store.theme);
      await replaceSetting(conn, site, "xola_catalog", store.xolaCatalog);
    }
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  }
}

function bit(value) {
  if (value == null) return undefined;
  return value === 1 || value === true;
}

async function loadStore(conn, site) {
  const store = emptyStore();
  const [pages] = await conn.query("SELECT path, title, seo_title, description, kicker, paragraphs_json, blocks_json, created FROM pages WHERE site = ?", [site]);
  for (const row of pages) {
    const page = { title: row.title, seoTitle: row.seo_title, description: row.description };
    if (row.kicker) page.kicker = row.kicker;
    const paragraphs = jsonValue(row.paragraphs_json);
    const blocks = jsonValue(row.blocks_json);
    if (paragraphs) page.paragraphs = paragraphs;
    if (blocks) page.blocks = blocks;
    if (row.created) page.created = true;
    store.pages[row.path] = page;
  }
  const [articles] = await conn.query("SELECT path, html FROM page_articles WHERE site = ?", [site]);
  for (const row of articles) store.articles[row.path] = row.html;
  const [placements] = await conn.query("SELECT path, sitemap, sort_order, hidden, parent_path, section, sub_label FROM placements WHERE site = ?", [site]);
  for (const row of placements) {
    const entry = {};
    if (row.sitemap != null) entry.sitemap = bit(row.sitemap);
    if (row.sort_order != null) entry.order = row.sort_order;
    if (row.hidden != null) entry.hidden = bit(row.hidden);
    if (row.parent_path) entry.parent = row.parent_path;
    if (row.section) entry.section = row.section;
    if (row.sub_label) entry.sub = row.sub_label;
    store.placement[row.path] = entry;
  }
  const [posts] = await conn.query("SELECT slug, body FROM blog_posts WHERE site = ?", [site]);
  for (const row of posts) store.posts[row.slug] = jsonValue(row.body);
  const [settings] = await conn.query("SELECT name, body FROM site_settings WHERE site = ?", [site]);
  for (const row of settings) {
    const body = jsonValue(row.body);
    if (row.name === "knowledge") store.knowledge = body;
    if (row.name === "org") store.org = body;
    if (row.name === "media") store.media = body;
    if (row.name === "google_reviews") store.googleReviews = body;
    if (row.name === "tripadvisor_reviews") store.tripadvisorReviews = body;
    if (row.name === "homepage") store.homepage = body;
    if (row.name === "theme") store.theme = body;
    if (row.name === "page_layouts" && body && typeof body === "object") store.pageLayouts = body;
    if (row.name === "redirects" && body && typeof body === "object") store.redirects = body;
    if (row.name === "xola_catalog") store.xolaCatalog = body;
    if (row.name === "alerts" && Array.isArray(body)) store.alerts = body;
    if (row.name === "landings" && body && typeof body === "object") store.landings = body;
    if (row.name === "secondaries" && body && typeof body === "object") store.secondaries = body;
    if (row.name === "menus" && body && typeof body === "object") store.menus = body;
  }
  if (site === "com") {
    const [trips] = await conn.query("SELECT id, body FROM trips");
    for (const row of trips) store.trips[row.id] = jsonValue(row.body);
    const [layouts] = await conn.query("SELECT trip_id, body FROM trip_layouts");
    for (const row of layouts) store.tripLayouts[row.trip_id] = jsonValue(row.body);
  }
  return store;
}

async function flagSet(conn, name) {
  const [rows] = await conn.query("SELECT name FROM app_flags WHERE name = ?", [name]);
  return rows.length > 0;
}

async function setFlag(conn, name) {
  await conn.query("INSERT IGNORE INTO app_flags (name) VALUES (?)", [name]);
}

async function importFileStore(conn, site) {
  const flag = `cms-imported-${site}`;
  if (await flagSet(conn, flag)) return;
  const file = path.join(dataRoot(), site === "org" ? "cms.org.json" : "cms.json");
  const parsed = readJson(file);
  if (parsed) await saveStore(conn, site, { ...emptyStore(), ...parsed });
  await setFlag(conn, flag);
}

async function loadUsers(conn) {
  const [rows] = await conn.query("SELECT id, name, email, role, password_hash, password_version, created_at FROM studio_users");
  if (rows.length === 0 && !(await flagSet(conn, "users-imported"))) {
    const parsed = readJson(path.join(dataRoot(), "studio-users.json"));
    if (Array.isArray(parsed) && parsed.length > 0) {
      await saveUsers(conn, parsed);
      await setFlag(conn, "users-imported");
      return parsed;
    }
    await setFlag(conn, "users-imported");
  }
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    passwordHash: row.password_hash,
    passwordVersion: row.password_version,
    createdAt: row.created_at,
  }));
}

async function saveUsers(conn, users) {
  await conn.beginTransaction();
  try {
    await conn.query("DELETE FROM studio_users");
    for (const user of users) {
      await conn.query(
        `INSERT INTO studio_users (id, name, email, role, password_hash, password_version, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [user.id, user.name, user.email, user.role, user.passwordHash, user.passwordVersion, user.createdAt],
      );
    }
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  }
}

async function loadReviews(conn, site) {
  const [rows] = await conn.query("SELECT body FROM design_reviews WHERE site = ?", [site]);
  if (rows.length === 0) {
    const file = path.join(dataRoot(), site === "org" ? "design-review.org.json" : "design-review.json");
    const parsed = readJson(file);
    if (parsed && Array.isArray(parsed.items)) {
      await conn.query("INSERT INTO design_reviews (site, body) VALUES (?, CAST(? AS JSON))", [site, JSON.stringify(parsed)]);
      return parsed;
    }
    return { items: [] };
  }
  return jsonValue(rows[0].body);
}

async function main() {
  const command = JSON.parse(fs.readFileSync(0, "utf8"));
  const conn = await connect();
  try {
    await applySchema(conn);
    let result = true;
    if (command.op === "schema") result = true;
    else if (command.op === "load") {
      await importFileStore(conn, command.site);
      result = await loadStore(conn, command.site);
    } else if (command.op === "save") {
      await saveStore(conn, command.site, command.store);
      result = true;
    } else if (command.op === "users-load") result = await loadUsers(conn);
    else if (command.op === "users-save") {
      await saveUsers(conn, command.users);
      result = true;
    } else if (command.op === "reviews-load") result = await loadReviews(conn, command.site);
    else if (command.op === "reviews-save") {
      await conn.query(
        `INSERT INTO design_reviews (site, body) VALUES (?, CAST(? AS JSON))
         ON DUPLICATE KEY UPDATE body = VALUES(body)`,
        [command.site, JSON.stringify({ items: command.items })],
      );
      result = true;
    } else if (command.op === "media-list") {
      const [rows] = await conn.query("SELECT name FROM media_files ORDER BY updated_at DESC, name ASC");
      result = rows.map((row) => row.name);
    } else if (command.op === "media-exists") {
      const [rows] = await conn.query("SELECT 1 AS found FROM media_files WHERE name = ? LIMIT 1", [command.name]);
      result = rows.length > 0;
    } else if (command.op === "media-read") {
      const [rows] = await conn.query("SELECT bytes FROM media_files WHERE name = ? LIMIT 1", [command.name]);
      result = { data: rows.length > 0 ? Buffer.from(rows[0].bytes).toString("base64") : null };
    } else if (command.op === "media-write") {
      await conn.query(
        `INSERT INTO media_files (name, bytes) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE bytes = VALUES(bytes)`,
        [command.name, Buffer.from(command.data, "base64")],
      );
      result = true;
    } else if (command.op === "media-rename") {
      await conn.query("UPDATE media_files SET name = ? WHERE name = ?", [command.to, command.from]);
      result = true;
    } else if (command.op === "media-delete") {
      await conn.query("DELETE FROM media_files WHERE name = ?", [command.name]);
      result = true;
    } else {
      throw new Error(`Unknown database operation: ${command.op}`);
    }
    process.stdout.write(JSON.stringify({ ok: true, result }));
  } finally {
    await conn.end();
  }
}

main().catch((error) => {
  process.stderr.write(`${error && error.message ? error.message : error}\n`);
  process.exit(1);
});
