"use server";

import { IA_SECTIONS, iaLanding, type IaSectionId } from "@/content/ia";
import { ORG_SECTIONS, orgIaLanding, type OrgSectionId } from "@/content/org-ia";
import { collections } from "@/content/site";
import { activePages } from "@/lib/pages";
import { endAdminSession, hasAdminSession, passwordsMatch, adminPassword, startSession } from "@/lib/admin-auth";
import { ENV_ADMIN_ID, authenticateStudioUser, studioHasAdmin, studioUserCount } from "@/lib/studio-users";
import { STUDIO_SITE_COOKIE, type SiteKind } from "@/lib/site-host";
import { cookies } from "next/headers";
import { getBlogPost } from "@/lib/blog";
import { cleanLine, publishedDay, termList, type BlogPost } from "@/lib/blog-format";
import { getAllTrips, getCollection, getLongformIndex, getLongformMeta, getOrg, getPage, getTripLayout, normalizePath, publicPaths } from "@/lib/cms";
import { audiences, createPage, deleteCreatedPage, difficulties, hidePath, readStore, restorePath, saveContent, saveKnowledge, saveOffice, savePlacement, saveStoryPage, saveTheme, setIndexed, upsertTrip, type ContentPatch, type OfficePatch, type Placement } from "@/lib/content-store";
import { readSearchFields } from "@/lib/search-meta";
import type { KnowledgeSource } from "@/lib/guide-types";
import { defaultIaForPath, iaFromParentPath, resolvePageIa } from "@/lib/ia";
import { defaultOrgIaForPath, orgIaFromParentPath, resolveOrgPageIa } from "@/lib/org-ia";
import { knowledgeCatalog, readPublicPage } from "@/lib/knowledge";
import { readSeedHtml } from "@/lib/longform";
import { comparableHtml, htmlHasContent, sanitizeHtml } from "@/lib/rich-html";
import { parseHomeSections } from "@/lib/home-sections";
import type { HomepageSettings } from "@/lib/homepage";
import { layoutHasSections, parseTripLayout, storyHtml, type TripLayout, type TripModule } from "@/lib/trip-layout";
import { isOrgSite } from "@/lib/site-mode";
import { socialLinksFromForm } from "@/lib/social";
import { bodyFonts, bodySizes, colorTokens, defaultTheme, headingFonts, headingScales, type Theme } from "@/lib/theme";
import { addressLocked, studioPage, visualBody } from "@/lib/studio-pages";
import { blankLanding, landingFor, parseLanding } from "@/lib/landings";
import { blankSecondary, parseSecondary, secondaryFor } from "@/lib/secondaries";
import { normalizeLandingLook } from "@/lib/landing-look";
import type { StoredLanding } from "@/lib/content-store";
import { blogPostSlug, studioEditHref } from "@/lib/studio-nav";
import type { Area, Audience, BookingMode, DestinationId, Difficulty, Trip, TripStatus, TripType, XolaOption } from "@/lib/types";
import { xolaFieldPatch } from "@/lib/xola-catalog";
import { alignDepartures, createXolaExperience, updateXolaExperience, xolaKey } from "@/lib/xola";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const iaSectionIds = new Set<string>(Object.keys(IA_SECTIONS));
const orgSectionIds = new Set<string>(Object.keys(ORG_SECTIONS));

function parseIaSection(value: string): IaSectionId | null {
  return iaSectionIds.has(value) ? (value as IaSectionId) : null;
}

function parseOrgSection(value: string): OrgSectionId | null {
  return orgSectionIds.has(value) ? (value as OrgSectionId) : null;
}

export type FormState = { error?: string };

const destinations = new Set<DestinationId>(["yosemite", "olympic", "joshua-tree", "sequoia", "lassen"]);
const types = new Set<TripType>(["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"]);
const bookings = new Set<BookingMode>(["scheduled", "private", "request"]);
const statuses = new Set<TripStatus>(["published", "draft"]);
const areas = new Set<Area>(["valley", "glacier-point", "tioga", "hetch-hetchy"]);
const audienceSet = new Set<Audience>(audiences);
const difficultySet = new Set<Difficulty>(difficulties);
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const pathPattern = /^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function optionalNumber(value: string) {
  if (!value) return null;
  if (!/^\d+(\.\d+)?$/.test(value)) return undefined;
  return Number(value);
}

function optionalInt(value: string) {
  if (!value) return null;
  if (!/^\d+$/.test(value)) return undefined;
  return Number(value);
}

function safeNext(value: string) {
  if (!value.startsWith("/admin") || value.startsWith("//") || value.startsWith("/admin/login")) return "/admin/";
  return value.endsWith("/") ? value : `${value}/`;
}

export async function loginAction(formData: FormData) {
  const expected = adminPassword();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(text(formData, "next"));
  if (!expected) redirect("/admin/login/?error=1");
  const accounts = studioUserCount() > 0;
  if (!accounts || !studioHasAdmin()) {
    if (passwordsMatch(password, expected)) {
      await startSession(ENV_ADMIN_ID, 0);
      redirect(next);
    }
    if (!accounts) redirect("/admin/login/?error=1");
  }
  const user = authenticateStudioUser(text(formData, "email"), password);
  if (!user) redirect("/admin/login/?error=1");
  await startSession(user.id, user.passwordVersion);
  redirect(next);
}

export async function logoutAction() {
  await endAdminSession();
  redirect("/admin/login/");
}

function landing(site: SiteKind, next: string) {
  if (site === "org" && (next.startsWith("/admin/trips") || next.startsWith("/admin/guide"))) return "/admin/";
  return next;
}

export async function switchSiteAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const site: SiteKind = formData.get("site") === "org" ? "org" : "com";
  const jar = await cookies();
  jar.set(STUDIO_SITE_COOKIE, site, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect(landing(site, safeNext(text(formData, "next"))));
}

export async function saveThemeAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const intent = text(formData, "intent");
  const theme = intent === "restore" ? defaultTheme : themeFromForm(formData);
  if (!theme) return { error: "Each color needs a hex value like #17352a." };
  saveTheme(theme);
  revalidatePath("/", "layout");
  redirect("/admin/look/?saved=1");
}

function themeFromForm(formData: FormData): Theme | null {
  const colors = {} as Theme["colors"];
  for (const token of colorTokens) {
    const value = text(formData, `color-${token.id}`).toLowerCase();
    if (!/^#[0-9a-f]{6}$/.test(value)) return null;
    colors[token.id] = value;
  }
  const bodyFont = bodyFonts.find((font) => font.id === text(formData, "bodyFont"))?.id ?? defaultTheme.bodyFont;
  const headingFont = headingFonts.find((font) => font.id === text(formData, "headingFont"))?.id ?? defaultTheme.headingFont;
  const bodySize = bodySizes.find((size) => String(size.id) === text(formData, "bodySize"))?.id ?? defaultTheme.bodySize;
  const headingScale = headingScales.find((scale) => String(scale.id) === text(formData, "headingScale"))?.id ?? defaultTheme.headingScale;
  return { colors, bodyFont, headingFont, bodySize, headingScale };
}

export async function saveOfficeAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const phoneDisplay = text(formData, "phoneDisplay");
  const phoneTel = text(formData, "phoneTel");
  const email = text(formData, "email");
  const street = text(formData, "street");
  const locality = text(formData, "locality");
  const region = text(formData, "region");
  const postalCode = text(formData, "postalCode");
  const reviews = text(formData, "reviews");
  const heroImage = text(formData, "heroImage");
  const permitLine = text(formData, "permitLine");
  const xolaSeller = text(formData, "xolaSeller");

  if (!phoneDisplay) return { error: "The phone number visitors see is required." };
  if (!/^\+[0-9]{10,15}$/.test(phoneTel)) return { error: "The dialable phone needs a + and digits only, like +18005138651." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a real email address." };
  if (!street || !locality || !region || !postalCode) return { error: "The mailing address needs every line." };
  if (!reviews) return { error: "The review line in the header is required." };
  if (!heroImage) return { error: "The homepage image address is required." };
  if (!permitLine) return { error: "The permit line is required." };
  if (!xolaSeller) return { error: "The Xola seller id is required." };
  const social = socialLinksFromForm(
    formData.getAll("socialPlatform").map((value) => String(value)),
    formData.getAll("socialHref").map((value) => String(value)),
  );
  if ("error" in social) return { error: social.error };

  const patch: OfficePatch = { phoneDisplay, phoneTel, email, street, locality, region, postalCode, reviews, heroImage, permitLine, xolaSeller, social: social.links };
  saveOffice(patch);
  revalidatePath("/", "layout");
  redirect("/admin/office/?saved=1");
}

export async function saveTripAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };

  const creating = text(formData, "mode") === "create";
  const id = text(formData, "id");
  const path = normalizePath(text(formData, "path"));
  const name = text(formData, "name");
  const seoTitle = text(formData, "seoTitle");
  const seoDescription = text(formData, "seoDescription");
  const summary = text(formData, "summary");
  const destination = text(formData, "destination") as DestinationId;
  const type = text(formData, "type") as TripType;
  const booking = text(formData, "booking") as BookingMode;
  const status = text(formData, "status") as TripStatus;
  const difficultyText = text(formData, "difficulty");
  const areaText = text(formData, "area");
  const durationDays = optionalInt(text(formData, "durationDays"));
  const durationMax = optionalInt(text(formData, "durationMax"));
  const miles = optionalNumber(text(formData, "miles"));
  const priceFrom = optionalInt(text(formData, "priceFrom"));
  const ageMin = optionalInt(text(formData, "ageMin"));
  const ageMax = optionalInt(text(formData, "ageMax"));
  const gradeMin = optionalInt(text(formData, "gradeMin"));
  const gradeMax = optionalInt(text(formData, "gradeMax"));

  if (!slug.test(id)) return { error: "The id is a short slug, like glacier-point-to-half-dome." };
  if (!pathPattern.test(path)) return { error: "The public address needs lowercase words separated by hyphens, starting with /." };
  const search = readSearchFields(formData);
  if ("error" in search) return search;
  if (!name || !seoTitle || !seoDescription || !summary) return { error: "Name, summary, and both SEO fields are required." };
  if (!destinations.has(destination) || !types.has(type) || !bookings.has(booking) || !statuses.has(status)) {
    return { error: "Park, type, booking, and status need a listed value." };
  }
  if (durationDays == null || durationDays < 1 || durationDays > 60) return { error: "Days needs a whole number from 1 to 60." };
  if (durationMax === undefined || miles === undefined || priceFrom === undefined || ageMin === undefined || ageMax === undefined || gradeMin === undefined || gradeMax === undefined) {
    return { error: "Days, miles, price, ages, and entering grades need to be blank or a number. Leave price blank when the trip is quoted by request." };
  }
  if (durationMax != null && durationMax < durationDays) return { error: "The longer length has to be at least the shorter one." };
  if (ageMin != null && ageMax != null && ageMax < ageMin) return { error: "The oldest age has to be at least the youngest." };
  if (gradeMin != null && (gradeMin < 1 || gradeMin > 12)) return { error: "Entering grades need to be from 1 to 12." };
  if (gradeMax != null && (gradeMax < 1 || gradeMax > 12)) return { error: "Entering grades need to be from 1 to 12." };
  if (gradeMin != null && gradeMax != null && gradeMax < gradeMin) return { error: "The oldest entering grade has to be at least the youngest." };
  if (difficultyText && !difficultySet.has(difficultyText as Difficulty)) return { error: "Pick a difficulty from the list, or leave it unset." };
  if (areaText && !areas.has(areaText as Area)) return { error: "Pick a Yosemite area from the list, or leave it unset." };

  const existing = getAllTrips().find((trip) => trip.id === id);
  if (creating && existing) return { error: "A trip with that id already exists. Open it from the trip list." };
  if (!creating && !existing) return { error: "That trip is no longer in the catalog." };
  if (getAllTrips().some((trip) => trip.path === path && trip.id !== id)) return { error: "Another trip already uses that address." };
  if (getCollection(path) || getPage(path)) return { error: "That address already belongs to another page." };

  const audience = formData.getAll("audience").map(String).filter((item): item is Audience => audienceSet.has(item as Audience));
  const image = text(formData, "image");
  const xolaId = text(formData, "xolaId");
  const fit = text(formData, "fit");
  const keptOptions: XolaOption[] | undefined = existing?.xolaOptions;

  const trip: Trip = {
    ...(existing ?? { id, path, name, seoTitle, seoDescription, summary, image: null, destination, type, durationDays, miles, difficulty: null, priceFrom, booking, audience, halfDome: false, featured: false, status }),
    id,
    path,
    name,
    seoTitle,
    seoDescription,
    summary,
    image: image || null,
    destination,
    type,
    durationDays,
    miles,
    difficulty: difficultyText ? (difficultyText as Difficulty) : null,
    priceFrom,
    booking,
    audience,
    halfDome: formData.get("halfDome") === "1",
    featured: formData.get("featured") === "1",
    status,
  };

  if (durationMax != null) trip.durationMax = durationMax;
  else delete trip.durationMax;
  if (ageMin != null) trip.ageMin = ageMin;
  else delete trip.ageMin;
  if (ageMax != null) trip.ageMax = ageMax;
  else delete trip.ageMax;
  if (gradeMin != null) trip.gradeMin = gradeMin;
  else delete trip.gradeMin;
  if (gradeMax != null) trip.gradeMax = gradeMax;
  else delete trip.gradeMax;
  if (areaText) trip.area = areaText as Area;
  else delete trip.area;
  if (xolaId) {
    trip.xolaId = xolaId;
    if (existing?.xolaScheduleId && existing.xolaId === xolaId) trip.xolaScheduleId = existing.xolaScheduleId;
  } else {
    delete trip.xolaId;
    delete trip.xolaScheduleId;
  }
  if (fit) trip.fit = fit;
  else delete trip.fit;
  if (search.search.shareImageAlt) trip.imageAlt = search.search.shareImageAlt;
  else delete trip.imageAlt;
  if (search.search.llmSummary) trip.llmSummary = search.search.llmSummary;
  else delete trip.llmSummary;
  if (search.search.keywords.length) trip.keywords = search.search.keywords;
  else delete trip.keywords;
  if (keptOptions?.length) trip.xolaOptions = keptOptions;
  else delete trip.xolaOptions;

  const storedHome = readStore().homepage;
  let homepage: HomepageSettings | undefined;
  if (storedHome && storedHome.featuredTripIds.length > 0) {
    const already = storedHome.featuredTripIds.includes(trip.id);
    const onHome = trip.featured && trip.status === "published";
    let ids = storedHome.featuredTripIds;
    if (onHome && !already) {
      if (ids.length >= 24) return { error: "The homepage trip list is full. Remove one on the Homepage screen." };
      ids = [...ids, trip.id];
    } else if (!onHome && already) {
      ids = ids.filter((item) => item !== trip.id);
    }
    if (ids !== storedHome.featuredTripIds) {
      const parsed = parseHomeSections(storedHome.sections);
      let placed = false;
      const sections =
        "sections" in parsed
          ? parsed.sections.map((section) => {
              if (section.type !== "trips" || placed) return section;
              placed = true;
              return { ...section, tripIds: ids };
            })
          : storedHome.sections;
      homepage = { ...storedHome, featuredTripIds: ids, sections };
    }
  } else if (trip.featured && trip.status === "published") {
    const count = getAllTrips().filter((item) => item.id !== trip.id && item.featured && item.status === "published").length;
    if (count >= 24) return { error: "The homepage trip list is full. Remove one on the Homepage screen." };
  }

  let articleHtml: string | undefined;
  if (formData.has("article")) {
    const html = sanitizeHtml(String(formData.get("article") ?? ""));
    const seed = readSeedHtml(path);
    const currentArticle = readStore().articles[path];
    if (!htmlHasContent(html)) {
      if (seed || currentArticle) return { error: "The page needs some text or a picture." };
    } else if (seed && comparableHtml(html) === comparableHtml(seed)) articleHtml = "";
    else if (!currentArticle && comparableHtml(html) === comparableHtml(visualBody(path))) articleHtml = undefined;
    else articleHtml = html;
  }

  let layout: TripLayout | null = null;
  if (formData.has("layout")) {
    let raw: unknown;
    try {
      raw = JSON.parse(String(formData.get("layout") ?? ""));
    } catch {
      return { error: "The trip sections could not be read. Try again." };
    }
    const parsed = parseTripLayout(raw);
    if ("error" in parsed) return parsed;
    layout = sanitizeLayout(parsed.layout);
  }

  let xolaFlag = "";
  let xolaDetail = "";
  let xolaAdded = 0;
  let createdListing = false;
  if (!trip.xolaId && !existing?.xolaId && trip.booking === "scheduled" && xolaKey()) {
    const created = await createXolaExperience({
      sellerId: getOrg().xolaSeller,
      name: trip.name,
      summary: trip.summary,
      description: trip.seoDescription || trip.summary,
      price: trip.priceFrom ?? 0,
      durationDays: trip.durationDays,
    });
    if (created.ok) {
      trip.xolaId = created.id;
      createdListing = true;
      xolaFlag = "created";
    } else {
      xolaFlag = "created-error";
      xolaDetail = created.error;
    }
  } else if (existing?.xolaId && trip.xolaId === existing.xolaId && xolaKey()) {
    const patch = xolaFieldPatch(existing, trip);
    if (patch) {
      const updated = await updateXolaExperience(trip.xolaId, patch);
      if (!updated.ok) {
        xolaFlag = "error";
        xolaDetail = updated.error;
      }
    }
  }
  if (trip.xolaId && layout && xolaKey()) {
    const aligned = await alignDepartures({
      experienceId: trip.xolaId,
      sellerId: getOrg().xolaSeller,
      previous: existing ? getTripLayout(existing.id) : null,
      submitted: layout,
      durationDays: trip.durationDays,
      scheduleId: trip.xolaScheduleId,
    });
    if (aligned.scheduleId) trip.xolaScheduleId = aligned.scheduleId;
    if (aligned.ok) {
      layout = aligned.layout;
      xolaAdded = aligned.added;
      if (aligned.added > 0 && aligned.pushed) xolaFlag = "both";
      else if (aligned.added > 0) xolaFlag = "added";
      else if (aligned.pushed) xolaFlag = "sent";
    } else {
      xolaFlag = "error";
      xolaDetail = aligned.error;
    }
  }
  if (createdListing) xolaFlag = xolaFlag === "error" ? "created-error" : "created";

  upsertTrip(trip, homepage, articleHtml === undefined ? null : { path, html: articleHtml }, layout);
  setIndexed(path, search.search.indexed, existing?.path);
  revalidatePath("/", "layout");
  const params = new URLSearchParams({ saved: "1" });
  if (xolaFlag) params.set("xola", xolaFlag);
  if (xolaAdded) params.set("added", String(xolaAdded));
  if (xolaDetail) params.set("detail", xolaDetail);
  redirect(`/admin/trips/${trip.id}/?${params.toString()}`);
}

export async function createXolaListingAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const id = text(formData, "id");
  const current = getAllTrips().find((item) => item.id === id);
  if (!current) redirect("/admin/trips/");
  if (current.xolaId) redirect(`/admin/trips/${current.id}/?saved=1`);

  const created = await createXolaExperience({
    sellerId: getOrg().xolaSeller,
    name: current.name,
    summary: current.summary,
    description: current.seoDescription || current.summary,
    price: current.priceFrom ?? 0,
    durationDays: current.durationDays,
  });
  if (!created.ok) redirect(tripXolaHref(current.id, "error", { detail: created.error }));

  const trip: Trip = { ...current, xolaId: created.id };
  delete trip.xolaScheduleId;
  const layout = getTripLayout(trip.id);
  let flag = "created";
  let detail = "";
  let added = 0;
  let layoutToSave = layout;
  if (layout) {
    const aligned = await alignDepartures({
      experienceId: created.id,
      sellerId: getOrg().xolaSeller,
      previous: layout,
      submitted: layout,
      durationDays: trip.durationDays,
    });
    if (aligned.scheduleId) trip.xolaScheduleId = aligned.scheduleId;
    if (aligned.ok) {
      layoutToSave = aligned.layout;
      added = aligned.added;
    } else {
      flag = "created-error";
      detail = aligned.error;
    }
  }
  upsertTrip(trip, undefined, null, layoutToSave ?? undefined);
  revalidatePath("/", "layout");
  redirect(tripXolaHref(trip.id, flag, { added, detail }));
}

function tripXolaHref(id: string, xola: string, extra?: { added?: number; detail?: string }) {
  const params = new URLSearchParams({ saved: "1", xola });
  if (extra?.added) params.set("added", String(extra.added));
  if (extra?.detail) params.set("detail", extra.detail);
  return `/admin/trips/${id}/?${params.toString()}`;
}

function sanitizeLayout(layout: TripLayout): TripLayout {
  return { ...layout, modules: layout.modules.map(sanitizeModule) };
}

function faqsFromLayout(layout: TripLayout): BlogPost["faqs"] {
  const module = layout.modules.find((item) => item.type === "faqs" && !item.hidden);
  if (!module || module.type !== "faqs") return [];
  const faqs: BlogPost["faqs"] = [];
  for (const item of module.items) {
    const question = cleanLine(item.question, 240);
    const answer = sanitizeHtml(item.answer).slice(0, 20000);
    const catalogId = item.catalogId && /^[a-z0-9-]+$/.test(item.catalogId) ? item.catalogId : "";
    if (!question || !answer) continue;
    faqs.push({ question, answer, ...(catalogId ? { catalogId } : {}) });
    if (faqs.length === 30) break;
  }
  return faqs;
}

function sanitizeModule(module: TripModule): TripModule {
  if (module.type === "html" || module.type === "details" || module.type === "note") return { ...module, html: sanitizeHtml(module.html) };
  if (module.type === "permits") return { ...module, html: sanitizeHtml(module.html) };
  if (module.type === "days") return { ...module, note: sanitizeHtml(module.note), footer: sanitizeHtml(module.footer), days: module.days.map((day) => ({ ...day, html: sanitizeHtml(day.html) })) };
  if (module.type === "prepare" || module.type === "faqs") return { ...module, items: module.items.map((item) => ({ ...item, answer: sanitizeHtml(item.answer) })) };
  if (module.type === "reviews") return { ...module, reviews: module.reviews.map((review) => ({ ...review, quote: sanitizeHtml(review.quote) })) };
  return module;
}

export async function saveContentAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const path = normalizePath(text(formData, "path"));
  const title = text(formData, "title");
  const seoTitle = text(formData, "seoTitle");
  const description = text(formData, "description");
  const kicker = text(formData, "kicker");
  if (!title || !seoTitle || !description) return { error: "Title, search title, and description are required." };

  const collection = getCollection(path);
  const page = getPage(path);
  const article = getLongformMeta(path);
  const trip = getAllTrips().find((item) => item.path === path);
  if (trip) return { error: "Open this trip from the trip list." };
  if (!collection && !page && !article) return { error: "That page is not in the studio." };

  const patch: ContentPatch = { title, seoTitle, description, kicker };
  if (formData.has("paragraphs")) {
    const paragraphs = text(formData, "paragraphs")
      .split(/\n\s*\n/)
      .map((item) => item.trim())
      .filter(Boolean);
    if (paragraphs.length === 0) return { error: "The intro needs at least one paragraph." };
    patch.paragraphs = paragraphs;
  }

  let articleHtml: string | undefined;
  if (formData.has("article")) {
    const html = sanitizeHtml(String(formData.get("article") ?? ""));
    if (!htmlHasContent(html)) return { error: "The page needs some text or a picture." };
    const seed = readSeedHtml(path);
    const currentArticle = readStore().articles[path];
    if (seed && comparableHtml(html) === comparableHtml(seed)) articleHtml = "";
    else if (!currentArticle && comparableHtml(html) === comparableHtml(visualBody(path))) articleHtml = undefined;
    else articleHtml = html;
  }

  saveContent(path, patch, articleHtml);
  revalidatePath("/", "layout");
  const blogSlug = path.startsWith("/blog/") ? path.slice("/blog/".length) : "";
  redirect(path === "/" ? "/admin/home/?saved=1" : blogSlug && !blogSlug.includes("/") ? `/admin/blog/${blogSlug}/?saved=1` : `/admin/pages${path}/?saved=1`);
}

function pacificDay() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function layoutHasVisibleContent(layout: TripLayout) {
  return layout.modules.some((module) => {
    if (module.hidden) return false;
    if (module.type === "html" || module.type === "details" || module.type === "note" || module.type === "permits") return htmlHasContent(module.html);
    if (module.type === "days") return module.days.length > 0 || htmlHasContent(module.note) || htmlHasContent(module.footer);
    if (module.type === "dates") return module.months.some((month) => month.label.trim().length > 0);
    if (module.type === "prepare" || module.type === "faqs") return module.items.some((item) => item.question.trim() || htmlHasContent(item.answer));
    if (module.type === "photos") return module.photos.length > 0;
    if (module.type === "alert") return true;
    return module.reviews.length > 0;
  });
}

function addressTaken(path: string, except: string) {
  if (path === except) return false;
  if (getAllTrips().some((trip) => trip.path === path)) return true;
  if (publicPaths().includes(path)) return true;
  const slug = blogPostSlug(path);
  const owner = blogPostSlug(except);
  return Boolean(slug && slug !== owner && getBlogPost(slug));
}

export async function saveStoryAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const from = normalizePath(text(formData, "current"));
  const to = normalizePath(text(formData, "path") || from);
  const title = text(formData, "title");
  const seoTitle = text(formData, "seoTitle");
  const description = text(formData, "description");
  const kicker = text(formData, "kicker");
  const search = readSearchFields(formData);
  if ("error" in search) return search;
  if (!title || !seoTitle || !description) return { error: "Title, search title, and description are required." };
  if (!pathPattern.test(to) || to === "/trip-finder" || to === "/admin" || to.startsWith("/admin/")) {
    return { error: "The address can use lowercase letters, numbers, and hyphens." };
  }
  const fromJournal = Boolean(blogPostSlug(from));
  const toJournal = Boolean(blogPostSlug(to));
  if (fromJournal !== toJournal) return { error: "Journal posts stay under /blog/." };
  if (to !== from && addressLocked(from)) return { error: "This page's address stays put. The story and search fields can still be changed." };
  if (addressTaken(to, from)) return { error: "That address already belongs to another page." };

  const currentSlug = blogPostSlug(from);
  const known = studioPage(from) || (currentSlug ? getBlogPost(currentSlug) : null);
  if (!known) return { error: "That page is not in the studio." };
  if (getAllTrips().some((trip) => trip.path === from)) return { error: "Open this trip from the trip list." };

  const secondaryPage = Boolean(secondaryFor(from) || secondaryFor(to) || text(formData, "secondary"));
  const landingPage = !secondaryPage && Boolean(landingFor(from) || landingFor(to) || text(formData, "landing"));
  let layout: TripLayout | undefined;
  let article = "";
  let landing: StoredLanding | undefined;
  let secondary: StoredLanding | undefined;
  if (secondaryPage) {
    let rawSecondary: unknown;
    try {
      rawSecondary = JSON.parse(String(formData.get("secondary") ?? ""));
    } catch {
      return { error: "The secondary sections could not be read. Try again." };
    }
    const parsedSecondary = parseSecondary(rawSecondary, to);
    if (!parsedSecondary) return { error: "The secondary page needs a headline." };
    secondary = {
      ...normalizeLandingLook({
        overlayColor: text(formData, "overlayColor"),
        overlayOpacity: text(formData, "overlayOpacity"),
      }),
      content: parsedSecondary,
      catalog: parsedSecondary.catalog,
      hidden: parsedSecondary.hidden,
    };
  } else if (landingPage) {
    let rawLanding: unknown;
    try {
      rawLanding = JSON.parse(String(formData.get("landing") ?? ""));
    } catch {
      return { error: "The landing sections could not be read. Try again." };
    }
    const parsedLanding = parseLanding(rawLanding, to);
    if (!parsedLanding) return { error: "The landing page needs a headline." };
    landing = {
      ...normalizeLandingLook({
        overlayColor: text(formData, "overlayColor"),
        overlayOpacity: text(formData, "overlayOpacity"),
      }),
      content: parsedLanding,
      catalog: parsedLanding.catalog,
      hidden: parsedLanding.hidden,
    };
  } else {
    let raw: unknown;
    try {
      raw = JSON.parse(String(formData.get("layout") ?? ""));
    } catch {
      return { error: "The sections could not be read. Try again." };
    }
    const parsed = parseTripLayout(raw);
    if ("error" in parsed) return parsed;
    layout = sanitizeLayout(parsed.layout);
    if (!layoutHasVisibleContent(layout)) return { error: "The page needs some text or a picture." };
    const story = storyHtml(layout);
    const seed = readSeedHtml(to);
    article = !htmlHasContent(story) || (seed && !layoutHasSections(layout) && comparableHtml(story) === comparableHtml(seed)) ? "" : story;
  }

  let post: BlogPost | null = null;
  const slug = blogPostSlug(to);
  if (slug && layout) {
    const existing = currentSlug ? getBlogPost(currentSlug) : null;
    const status = text(formData, "status") === "draft" ? "draft" : "published";
    const publishedOn = publishedDay(text(formData, "publishedAt"));
    const story = storyHtml(layout);
    post = {
      slug,
      title,
      seoTitle,
      description,
      keywords: search.search.keywords,
      topic: existing?.topic ?? "",
      summary: search.search.llmSummary,
      facts: existing?.facts ?? [],
      faqs: faqsFromLayout(layout),
      html: htmlHasContent(story) ? story : existing?.html || "<p></p>",
      status,
      author: cleanLine(text(formData, "author"), 80),
      tags: termList(text(formData, "tags")),
      categories: termList(text(formData, "categories")),
      publishedAt: publishedOn || (status === "published" ? existing?.publishedAt || getLongformMeta(from)?.publishedAt || pacificDay() : existing?.publishedAt ?? null),
      image: search.search.shareImage,
      imageAlt: search.search.shareImageAlt,
      updatedAt: new Date().toISOString(),
    };
  }

  saveStoryPage({
    from,
    to,
    patch: {
      title,
      seoTitle,
      description,
      kicker,
      shareImage: search.search.shareImage,
      shareImageAlt: search.search.shareImageAlt,
      llmSummary: search.search.llmSummary,
      keywords: search.search.keywords,
    },
    article,
    layout,
    post,
    indexed: search.search.indexed,
    landing,
    secondary,
  });
  revalidatePath("/", "layout");
  redirect(`${studioEditHref(to)}?saved=1`);
}

function isSeedContent(path: string) {
  return collections.some((item) => item.path === path) || activePages().some((item) => item.path === path) || getLongformIndex().some((item) => item.path === path);
}

export async function createPageAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const title = text(formData, "title");
  const description = text(formData, "description");
  const slugValue = text(formData, "slug");
  const parent = normalizePath(text(formData, "parent") || "/");
  if (!title || !description) return { error: "Title and description are required." };
  if (!slug.test(slugValue)) return { error: "The address can use lowercase letters, numbers, and hyphens." };
  const path = parent === "/" ? `/${slugValue}` : `${parent}/${slugValue}`;
  if (!pathPattern.test(path) || path === "/trip-finder" || path === "/admin" || path.startsWith("/admin/")) {
    return { error: "That address is reserved or not valid." };
  }
  if (parent !== "/" && !getCollection(parent) && !getPage(parent) && !getLongformMeta(parent)) {
    return { error: "Choose a parent page that already exists." };
  }
  if (getAllTrips().some((trip) => trip.path === path) || publicPaths().includes(path)) {
    return { error: "That address already belongs to another page." };
  }

  const landingTemplate = text(formData, "template") === "landing";
  const secondaryTemplate = text(formData, "template") === "secondary";
  const article = landingTemplate || secondaryTemplate ? "" : sanitizeHtml(String(formData.get("article") ?? ""));
  const ia = isOrgSite() ? defaultOrgIaForPath(path) : defaultIaForPath(path);
  const landing = landingTemplate ? blankLanding({ path, title, text: description }) : null;
  const secondary = secondaryTemplate ? blankSecondary({ path, title, text: description }) : null;
  createPage(
    path,
    { title, seoTitle: title, description, kicker: "", blocks: [{ type: "paragraph", text: description }] },
    formData.get("sitemap") === "1",
    htmlHasContent(article) ? article : undefined,
    ia,
    landing
      ? {
          overlayColor: "#17352a",
          overlayOpacity: 48,
          content: landing,
          catalog: landing.catalog,
          hidden: landing.hidden,
        }
      : undefined,
    secondary
      ? {
          overlayColor: "#17352a",
          overlayOpacity: 48,
          content: secondary,
          catalog: secondary.catalog,
          hidden: secondary.hidden,
        }
      : undefined,
  );
  revalidatePath("/", "layout");
  redirect(`/admin/pages${path}/`);
}

export async function removePageAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const path = normalizePath(text(formData, "path"));
  const trip = getAllTrips().find((item) => item.path === path);
  if (trip) redirect(`/admin/trips/${trip.id}/`);
  if (path === "/" || path === "/trip-finder" || path === "/admin") redirect("/admin/pages/");
  const createdOnly = readStore().pages[path]?.created === true && !isSeedContent(path);
  const known = createdOnly || isSeedContent(path);
  if (!known) redirect("/admin/pages/");
  if (createdOnly) deleteCreatedPage(path);
  else hidePath(path);
  revalidatePath("/", "layout");
  const fallback = createdOnly ? "/admin/pages/" : `/admin/pages${path}/`;
  redirect(createdOnly ? "/admin/pages/?removed=1" : safeNext(text(formData, "return") || fallback));
}

export async function restorePageAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const path = normalizePath(text(formData, "path"));
  if (!isSeedContent(path) && readStore().pages[path]?.created !== true) redirect("/admin/pages/");
  restorePath(path);
  revalidatePath("/", "layout");
  redirect(safeNext(text(formData, "return") || `/admin/pages${path}/`));
}

export async function saveSitemapAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const paths = formData.getAll("path").map((value) => normalizePath(String(value)));
  const parents = formData.getAll("parent").map((value) => normalizePath(String(value)));
  const included = new Set(formData.getAll("include").map((value) => normalizePath(String(value))));
  const allowed = new Set(publicPaths());
  const locked = new Set(["/", "/trip-finder"]);
  const requested = new Map<string, string>();
  paths.forEach((path, index) => {
    if (!allowed.has(path) || locked.has(path)) return;
    const parent = parents[index] === "/" ? "" : parents[index] ?? "";
    requested.set(path, parent && parent !== path && allowed.has(parent) ? parent : "");
  });
  const entries: Record<string, Placement> = {};
  paths.forEach((path, index) => {
    if (!allowed.has(path) || path === "/admin") return;
    const on = locked.has(path) || included.has(path);
    let parent = locked.has(path) ? "" : requested.get(path) ?? "";
    const seen = new Set<string>([path]);
    let cursor = parent;
    while (cursor) {
      if (seen.has(cursor)) {
        parent = "";
        break;
      }
      seen.add(cursor);
      cursor = requested.get(cursor) ?? "";
    }
    const entry: Placement = on ? { sitemap: true, hidden: false, order: index, parent } : { sitemap: false, order: index, parent };
    if (isOrgSite()) {
      const fromParent = parent ? orgIaFromParentPath(parent) : null;
      const ia = fromParent ?? resolveOrgPageIa(path);
      entry.section = ia.section;
      entry.sub = ia.sub;
    } else {
      const fromParent = parent ? iaFromParentPath(parent) : null;
      const ia = fromParent ?? resolvePageIa(path);
      entry.section = ia.section;
      entry.sub = ia.sub;
    }
    entries[path] = entry;
  });
  savePlacement(entries);
  revalidatePath("/", "layout");
  redirect("/admin/sitemap/?tab=tree&saved=1");
}

/** Reassign pages to an IA menu item from the visual map tab. */
export async function saveIaAssignAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const target = text(formData, "target");
  const [rawSection, ...rest] = target.split("::");
  const sub = rest.join("::").trim() || text(formData, "sub");
  const paths = formData.getAll("path").map((value) => normalizePath(String(value)));
  const org = isOrgSite();
  const orgSection = org ? parseOrgSection(rawSection) : null;
  const comSection = org ? null : parseIaSection(rawSection);
  const section = orgSection ?? comSection;
  const validSub = orgSection
    ? ORG_SECTIONS[orgSection].items.some((item) => item.id === sub)
    : comSection
      ? IA_SECTIONS[comSection].items.some((item) => item.id === sub)
      : false;
  if (!section || !sub || !validSub) {
    redirect("/admin/sitemap/?tab=map");
  }
  const allowed = new Set(publicPaths());
  const locked = new Set(org ? ["/"] : ["/", "/trip-finder"]);
  const landing = orgSection ? orgIaLanding(orgSection, sub) : iaLanding(comSection!, sub);
  const entries: Record<string, Placement> = {};
  const current = readStore().placement;
  paths.forEach((path, index) => {
    if (!allowed.has(path) || locked.has(path) || path === "/admin") return;
    const parent = landing && landing !== path && allowed.has(landing) ? landing : current[path]?.parent ?? "";
    entries[path] = {
      ...current[path],
      section,
      sub,
      parent,
      order: current[path]?.order ?? index,
      sitemap: current[path]?.sitemap !== false,
      hidden: current[path]?.hidden === true ? true : false,
    };
  });
  if (Object.keys(entries).length) savePlacement(entries);
  revalidatePath("/", "layout");
  redirect(`/admin/sitemap/?tab=map&section=${encodeURIComponent(section)}&sub=${encodeURIComponent(sub)}&saved=1`);
}

export async function fetchGuideLinkAction(input: string): Promise<{ title: string; url: string; body: string } | { error: string }> {
  if (!(await hasAdminSession())) return { error: "Sign in again to add a link." };
  try {
    return await readPublicPage(input);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "That link could not be read." };
  }
}

export async function saveGuideKnowledgeAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const known = new Set(knowledgeCatalog().map((row) => row.path));
  const included = new Set(formData.getAll("include").map((value) => normalizePath(String(value))));
  const excluded = [...known].filter((path) => !included.has(path));
  const on = new Set(formData.getAll("sourceOn").map((value) => String(value)));
  const sources: KnowledgeSource[] = [];
  for (const value of formData.getAll("sourceId")) {
    if (sources.length >= 40) break;
    const id = String(value).trim().slice(0, 80);
    if (!id || sources.some((source) => source.id === id)) continue;
    const kind = formData.get(`kind-${id}`) === "link" ? "link" : "document";
    const title = String(formData.get(`title-${id}`) ?? "").trim().slice(0, 180);
    const url = String(formData.get(`url-${id}`) ?? "").trim().slice(0, 500);
    const body = String(formData.get(`body-${id}`) ?? "").trim().slice(0, kind === "link" ? 12000 : 20000);
    if (!title || !body) continue;
    if (kind === "link" && !/^https?:\/\//i.test(url)) continue;
    sources.push({ id, kind, title, url: kind === "link" ? url : "", body, included: on.has(id) });
  }
  saveKnowledge({ excluded, sources });
  revalidatePath("/", "layout");
  redirect("/admin/guide/?saved=1");
}
