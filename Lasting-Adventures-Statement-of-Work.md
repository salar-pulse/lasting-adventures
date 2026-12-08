# Statement of Work

## Lasting Adventures website, studio, and guide

**Prepared for** Lasting Adventures, Inc.
**Prepared by** Cevant
**Date** October 30, 2026
**Fee** $60,000
**Calendar** 8 weeks, with design and build overlapping

## 1. Purpose

Replace the public WordPress experience at lastingadventures.com with a custom site whose job is to help a traveler find a trip, understand it, and book it. The office gets a studio to edit pages, trips, pictures, the sitemap, contact details, and what the Guide is allowed to know.

The existing trip URLs stay. Prices, ages, permits, and booking rules come from the current site. The 214 journal posts under `/blog/` stay reserved and are not rebuilt.

## 2. Scope

### Discovery, information architecture, and UX

- Audit the live site: trip catalog, navigation, booking paths, and URLs that must survive.
- Information architecture across five parks (Yosemite, Olympic, Joshua Tree, Sequoia & Kings Canyon, Lassen), trip types (backpacking, day hikes, youth camps, camping, lodging, winter), and audiences (adults, families, youth, teens, women, groups).
- Trip-finder flow: park, kind of adventure, length, and who is coming, with results that show length, distance, difficulty, and price on the card.
- Page patterns for home, trip, collection, article, request, contact, and FAQ.
- Guide behavior: a collapsible right column that recommends real trips and can open checkout, opened from a corner tab. Closed by default.

### Visual design

- A desktop-first system, then phone and tablet: forest, paper, and gold palette; Fraunces for headlines and Figtree for text.
- Header, footer, trip cards, banners, forms, and the Guide panel, including the corner tab on both cream and green backgrounds.
- Studio chrome in the familiar WordPress pattern: left navigation, white panels, and a clear list of pages.

### Public front end

- Homepage with hero search, featured trips, park entry points, and the office phone.
- Sticky header with destination, backpacking, youth camp, day hike, and about menus. Menus do not widen the page.
- Trip cards and filtered collection pages for parks, trip types, Half Dome, private trips, and youth programs.
- Trip pages that carry the same facts as the card, the existing story, difficulty, fit, and the published booking rules: 48-hour refund, lifetime credit, free date changes, and dates that firm up about 23–24 weeks out.
- Trip finder with guided steps and a full filterable catalog.
- Request, contact, and FAQ templates where a trip is still arranged with the office.
- Rendering of the existing longform guides (about 147) without rewriting that HTML.
- Responsive layout from phone through desktop, including the Guide taking the full screen on small viewports.

### Catalog, SEO, and booking

- Structured catalog of the 60 published trips: park, type, duration, miles, difficulty, price, audience, ages, Half Dome, and booking mode.
- Existing trip URLs kept, including trailing slashes. Canonicals, Open Graph, and Twitter cards on indexable pages.
- XML sitemap, robots rules, and organization and trip structured data.
- `llms.txt` and `llms-full.txt` so answer engines get the published catalog and the instruction not to invent dates, coupons, or permits.
- Xola checkout on trips that have a listing, including trips that sell more than one option. Seller and experience IDs stay the ones already in use. Request-a-date remains where checkout is not the path.
- The journal archive is reserved. Those 214 posts are not republished as stubs.

### Studio (admin)

- Password sign-in, signed session cookie, and admin pages kept out of search results.
- Dashboard with counts for pages, trips, and pictures.
- Pages: list, add, edit, take off the site, and restore. Rich-text editing with headings, lists, links, and pictures from the library.
- Trip editor in the same layout: story on the page, facts in side panels, public URL unchanged.
- Media library of uploads plus pictures already used on the site, with search.
- Sitemap: drag to reorder and nest. Nesting does not change the public URL. Home and trip finder stay locked in place.
- Office settings for phone, email, address, and homepage photo, applied on the public site after save.
- Edits stored on a persistent disk so a new deploy does not wipe them.

### Guide

- Public assistant in a right column. It summarizes the page the visitor is on, answers from published content, and returns up to three real trips with price and a path to checkout or a date request.
- Answers are limited to the catalog and the pages the office has included. Phone, address, and booking rules always remain available. The assistant does not invent prices, ages, dates, or permit claims.
- Studio screen to include or exclude trips, pages, and guides, and to add a document or a public link. Added links are read once and stored. Private or internal addresses are refused.
- A per-visitor request limit, and a clear failure when the model is unavailable.

### Quality and launch

- Browser checks of the public site and the studio on desktop and phone: finder, a trip page, checkout handoff, page edit, sitemap move, and a Guide question.
- Content check that prices, Half Dome facts, and booking rules match the source the office approved.
- Production deploy on Railway with a persistent volume, admin password, and model key configured as environment variables.
- A launch walkthrough for the office and a short window of fixes inside this scope.

## 3. Assumptions

- Lasting Adventures provides the current site, Xola seller access, brand files, and a single reviewer who can approve a phase within five business days.
- Facts on the site are taken from the current site or from the office. The build does not invent prices, ages, coupon codes, or permit language.
- Photography already on the site is reused. New photo or video production is separate.
- Xola remains the system that takes payment and holds departures. This work embeds that checkout.
- One shared studio password is enough. Separate staff accounts and roles are separate work.
- English only.
- Two rounds of revision on the main templates (home, trip, finder, studio page, Guide). Further redesign is a change.
- Hosting, the Xola plan, and model usage are Lasting Adventures costs and are not in the fee below.
- The journal stays on its current URLs until a later project imports it.
- A production volume is mounted before studio edits are treated as durable.

## 4. Outside this engagement

- Rebuilding or rewriting the 214 journal posts.
- Replacing Xola, or building card processing, taxes, or waivers.
- Permit applications, email marketing, a CRM, or a mobile app.
- Ongoing copywriting, trip research, or monthly content operations.
- Multi-language, A/B testing, and role-based staff permissions.
- A retainer after the launch fix window. Later changes are estimated and priced before work starts.

## 5. Tech stack

| Layer | Choice |
| --- | --- |
| Application | Next.js 15 (App Router), React 19, TypeScript |
| Presentation | Tailwind CSS 4, Fraunces and Figtree |
| Content | Typed trip catalog plus existing longform HTML. Studio edits overlay that seed in a JSON store on disk |
| Editor | TinyMCE 8 inside the studio, GPL build, pictures uploaded into the library |
| Booking | Xola `checkout.js`, opened with the seller and experience already on each trip |
| Guide | OpenAI chat API. Retrieval is keyword search over the published catalog, guides, and office-added notes. No separate vector database |
| Hosting | Railway, Node, persistent volume for studio data and uploads |
| SEO | Canonical URLs, sitemap, robots, Open Graph, schema.org, `llms.txt` |

The studio is server-rendered. Public pages read the same content store, so an office save shows up without a separate publish pipeline.

## 6. Timeline

Eight weeks. Design leads. Building starts in week 2. Later phases overlap.

| Weeks | Phase | What Lasting Adventures can review |
| --- | --- | --- |
| 1–2 | Discovery, UX, and visual design | Finder flow and the main screens: home, trip, finder, and Guide |
| 2–4 | Public front end | Clickable site: home, menus, cards, collections, trip pages, forms |
| 3–5 | Catalog, SEO, and booking | 60 trips on their real URLs, checkout on a listed trip, sitemap and `llms.txt` |
| 4–6 | Studio | Sign-in, pages, trip editor, media, sitemap drag-and-nest, office settings |
| 6–7 | Guide | Right column on the public site, and the knowledge screen in the studio |
| 7–8 | QA and launch | Fixes from review, production deploy, office walkthrough |

A one-week slip in a review moves the phases that depend on it by the same amount.

## 7. Cost

Fixed fee for the scope in this statement of work.

| Phase | Amount |
| --- | ---: |
| Discovery, information architecture, and UX | $5,400 |
| Visual design, desktop and mobile | $4,200 |
| Public front end | $15,600 |
| Catalog, SEO, and booking | $8,400 |
| Studio | $14,400 |
| Guide, public and studio | $7,200 |
| QA and launch | $4,800 |
| **Total** | **$60,000** |

Billing, due at the start of each phase:

1. Design — $9,600
2. Public site and catalog — $24,000
3. Studio — $14,400
4. Guide, QA, and launch — $12,000

Work past this scope is estimated and priced before it starts. Railway, the domain, Xola, and OpenAI usage stay outside the fee.
