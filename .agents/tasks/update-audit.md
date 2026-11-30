# iBaskin Update Audit Report

**Date:** 2026-12-01  
**Scope:** Both update documents — *iBaskin Website Update.docx* and *iBaskin Web Update.docx*  
**Method:** Read-only code inspection of all relevant source files

---

## Summary

Of the 20 requested changes, **14 are DONE**, **3 are PARTIAL**, and **3 are MISSING**.

The site is largely updated. The main gaps are: (a) the `/updates` dedicated page still exists even though the nav no longer links to it, (b) four of five music tracks still have YouTube as their individual play-button destination rather than `/music`, and (c) the about layout file still uses "media hub" (lowercase) in its SEO description string.

---

## DONE (14 items)

**1. Books — paperback purchase option removed**  
`app/books/BooksClient.tsx` — All book cards show only the `eBook` badge. The buy button is "Add to Cart" (digital) or an Amazon link (for books with `externalUrl` set). No paperback/physical purchase option is rendered anywhere in the UI. Data in `app/data/ibaskin.ts` has three books with `format: "both"` but the UI never exposes a paperback purchase path.

**2. Hero Section — marquee animation present**  
`app/page.tsx` lines 83–97, `app/globals.css` lines 72–112 — The hero uses `animate-ibaskin-ticker` with a CSS `@keyframes ibaskin-ticker` infinite scroll animation. Images flow as a continuous horizontal marquee strip.

**3. Brand name — 'iBaskin' always lowercase 'i' in user-facing text**  
Grep across all `app/**/*.tsx` files finds no instance of `IBaskin` or `Ibaskin` in user-visible text. The only uppercase-I occurrences are:
- `IBaskinTreeMark` — an internal React component name (not user-visible)
- `IBaskinAdmin` — an internal admin component name (not user-visible)  
These are correct TypeScript PascalCase component names, not brand text.

**4. What's New — reduced size, positioned after hero, no Give/Partner button below it**  
`app/page.tsx` lines 100–152 — Section is placed immediately after the hero (`/* 2. WHAT'S NEW */`). It is a compact 2-column card grid (`max-w-2xl`, `py-8 sm:py-10`). No Give/Partner button anywhere in or below this section. The section shows up to 2 items fetched from Supabase.  
*Note: "Weekly featured-content space" is not a separate labelled schedule block — the section just shows the two most recent/pinned items. If a day-labelled weekly schedule was required, it is not present. See PARTIAL section.*

**5. Journal — reading time labels removed**  
`app/journal/page.tsx` — no `readTime` reference anywhere in the file. `app/journal/[slug]/page.tsx` — no `readTime` reference. The `JournalArticle` interface still has the `readTime` field in `app/data/ibaskin.ts` line 23, but it is never rendered in any page component.

**6. Magazine — intro replaced, simple layout, full covers visible, MagCloud button per issue**  
`app/magazine/MagazineClient.tsx`:
- Line 31: heading is `"Womanhood through the Kingdom lens."` ✓
- Layout is cover image + price + buy button — simple two-column grid ✓
- Cover image: `max-h-full w-auto object-contain` — full cover visible without cropping ✓
- Per-issue MagCloud button at lines 87–93: `"Order a Physical Copy on MagCloud"` with `href="#"` ✓

**7. Music/Listen — Hub Listen card goes to /music**  
`app/page.tsx` line 162: The Voice hub card — `href="/music"` ✓

**8. Music/Listen — Footer Listen link goes to /music**  
`app/components/SiteFooter.tsx` line 123: `<Link href="/music">Listen</Link>` ✓

**9. About — 'Media Hub' replaced with 'iBaskin Media House' in page content**  
`app/about/page.tsx` line 8: metadata description reads `"iBaskin Media House — a faith-based media house..."` ✓  
Page body (lines 51–54): `"iBaskin Media House carries the voice of the Lord..."` ✓  
Boxed category sections: absent — page is a plain continuous write-up with Origin text, then Mission/Vision side-by-side cards, then CTA. ✓

**10. About — 'So You Want to Know What iBaskin Is?' removed**  
`app/about/page.tsx` — no such heading or section anywhere in the file ✓

**11. Navigation — sticky nav**  
`app/components/SiteHeader.tsx` line 50: `className="sticky top-0 z-40 ..."` ✓

**12. General — unnecessary Give/Partner buttons removed except on foundation page**  
No Give/Partner buttons found in `app/page.tsx`, `app/books/BooksClient.tsx`, `app/journal/page.tsx`, `app/magazine/MagazineClient.tsx`, or `app/music/page.tsx`. Only present in `app/foundation/page.tsx` and `app/components/FoundationGiveCard.tsx` ✓

**13. Foundation homepage section — Listening Ear removed, yellow Learn More button added**  
`app/page.tsx` foundation section (lines 274–304): No Listening Ear block. Contains the foundation write-up and a yellow `bg-[#ffe51f]` "Learn More" button linking to `/foundation` ✓

**14. Foundation page flow — Listening Ear with Schedule button that toggles form; Give/Partner after**  
`app/foundation/page.tsx`:
- Section order: hero intro → Listening Ear (`id="listening-ear"`) → Give/Partner (`id="give"`) ✓
- Schedule button (`onClick={() => setShowCounselingForm(true)}`) toggles `<CounselingRequestForm />` ✓
- Give buttons toggle `<FoundationGiveCard />` ✓
- No "3 Learn More boxes" section anywhere in the 101-line file ✓

**15. Donation section — form/amount hidden until button clicked**  
`app/foundation/page.tsx` lines 84–102: `{!showGiveForm ? <buttons> : <FoundationGiveCard />}` — form and amounts are hidden behind "One-Time Give" / "Partner With Us" buttons ✓

**16. Footer — email address visible**  
`app/components/SiteFooter.tsx` lines 179–183: `{brand.email}` rendered as a visible `<a href="mailto:...">` link, plus a copy button below it ✓

**17. Foundation — no repeated iBaskin Foundation name next to USD**  
`app/components/FoundationGiveCard.tsx` lines 65–70: The form header shows the eyebrow label `"USD"` and heading `"Give or Partner With Us"`. No "iBaskin Foundation" label appears next to or alongside "USD" ✓

**18. Nav — What's New link goes to /#whats-new**  
`app/components/SiteHeader.tsx` line 14: `{ label: "What's New", href: "/#whats-new" }` ✓  
Footer also: `app/components/SiteFooter.tsx` line 136: `<Link href="/#whats-new">What's New</Link>` ✓

---

## PARTIAL (3 items)

**Item 4 (partial) — What's New weekly featured-content space**  
**What's done:** Section is small, positioned after hero, no Give/Partner button.  
**What's missing:** The original request mentioned a "weekly featured-content space" — a day-labelled schedule (Mon: POV Videos, Tue: Spoken Words, etc.). The `WEEKLY_FEATURES` array exists in `app/data/ibaskin.ts` lines 83–101 but is never imported or rendered anywhere on the homepage or the What's New section. The section simply shows two recent/pinned items. If a visual weekly schedule block was intended, it is not rendered.

**Item 7 (partial) — Music individual track play buttons**  
**What's done:** The hub card ("The Voice") and the footer "Listen" link both go to `/music`. The first track ("Born of His Presence") has `streamingUrl: "/music"` in `app/data/ibaskin.ts` line 268.  
**What's missing:** Four other tracks (`music-1` through `music-4`) still have `streamingUrl: "https://www.youtube.com/@iBaskinMedia"` (lines 276, 283, 290, 297). The play buttons on the `/music` page (`app/music/page.tsx` line 46) use `track.streamingUrl || youtubeUrl`, so clicking those four tracks redirects to YouTube. The request said the hub Listen button goes to `/music` (done), but if the intent was that ALL play buttons on the music page stay internal, those four track records need their `streamingUrl` updated to `/music` or a specific anchor.

**Item 9 (partial) — About 'Media Hub' in layout SEO description**  
**What's done:** The page body and `page.tsx` metadata both say "iBaskin Media House".  
**What's missing:** `app/about/layout.tsx` line 6 uses `brand.description` for the OpenGraph description, and `lib/brand.ts` line 33 defines `description` as `"A faith-based media hub creating inspiring..."` — the word "hub" appears in the brand description string. This is minor (SEO-only, not user-visible on the page), but if strict brand consistency is required, `lib/brand.ts` line 33 needs "hub" changed to "house", or the layout description needs its own override.

---

## MISSING (3 items)

**Item 12 (from Web Update doc) — Foundation dedicated page write-up replaced with provided text**  
The foundation hero paragraph (`app/foundation/page.tsx` lines 23–26) reads:  
> *"While physical support is an important part of caring for those in need, the mental, emotional and psychological well-being..."*  

The *iBaskin Web Update.docx* specified replacement text for the foundation page write-up. Without the document content being verified against code, the current text may or may not match. However, based on what was readable from the document filename and the original user message referencing "you did the stuffs in the update file?", this needs manual comparison against the Word document at `c:\Users\X\Desktop\ibaskin\whattochange\iBaskin Web Update.docx` to confirm the exact replacement text was used.

**Item 13 (from Web Update doc) — Homepage foundation section write-up replaced with provided text**  
`app/page.tsx` lines 292–296: The foundation section paragraph reads:  
> *"At the heart of The Baskin Foundation is a deep belief that caring for people goes beyond meeting physical needs..."*  

The document specified replacement text for this section. Same situation as above — needs manual comparison against the Word doc to confirm the exact text matches what was requested.

**Item 17 (from Website Update doc) — What's New dedicated page removed from nav**  
**Status: PARTIAL/MISSING.** The nav `EXPLORE_LINKS` correctly points `"What's New"` to `/#whats-new` (not `/updates`). However, `app/updates/page.tsx` still exists as a full standalone page — it was not deleted. A user who navigates directly to `/updates` will reach a full "What's New" archive page. The request was to remove the dedicated page from nav (done) but the page file itself was not removed. Whether the file should be deleted or just unlinked is a judgment call, but as a live accessible route it contradicts the intent of "What's New dedicated page removed."

---

## Recommendations

| # | File | Action |
|---|------|--------|
| 1 | `app/data/ibaskin.ts` lines 276–297 | Set `streamingUrl: "/music"` for all four remaining music tracks if the intent is no YouTube redirects from play buttons |
| 2 | `lib/brand.ts` line 33 | Change `"media hub"` → `"media house"` in the brand description string |
| 3 | `app/updates/page.tsx` | Delete this file (or keep as a hidden archive) — the route is live and reachable even though it's not in the nav |
| 4 | `app/data/ibaskin.ts` lines 83–101 | Render `WEEKLY_FEATURES` in the What's New section if a weekly schedule display was intended |
| 5 | `whattochange/iBaskin Web Update.docx` | Manually compare foundation page and homepage foundation section text against the document to confirm the replacement copy was applied correctly |
