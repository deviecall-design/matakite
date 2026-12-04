# Test report

Run on 4 December 2026 against `http://127.0.0.1:8765`, the branch `cursor/nav-ux-rebuild-1090`. This is not a test with a person. The journeys are scripted. Lighthouse is a local mobile run of the season page, through Chrome’s headless mode, not a run of the Vercel preview. A cold cache on a static file server makes the performance number harsher than a CDN, and it also means the cache warning is partly the server.

## Journeys

`node test/ux-journeys.mjs` at 390×844 and 1280×800. Every check below passed on both widths except where a row says otherwise.

| Journey | Before (`26b0e90`, live site) | After this branch |
|---|---|---|
| See the season result without hunting | The hero showed 8–5–0, but there was no way to get back to it. On this branch, before the last fix, loading a Test scrolled the document so the hero was already gone. | Pass. 8, 5 and 0 are in the hero, 65px from the top, on load. |
| Jump to a specific Test | Margin bars about 28px wide. No chips. | Pass. The second chip selects that Test (`aria-pressed=true`) and the score line changes. |
| Replay a match | The pitch at 0′ was an empty box. | Pass. The idle state reads 0–0, Press play, and the first stored event (Henry Slade, penalty, 2′). Pressing play moves the clock off 0′. |
| Find a player | The Players link was not on screen under 900px. | Pass. Search for Barrett shows Beauden Barrett in the table. |
| Check sources, and come back | `data/SOURCES.md` had no navigation. | Pass. `sources.html` shows the notes under the same header. The wordmark returns to the season page. |
| Back to the top | Nothing. | Pass at 390. The Top button appears after one screen, its box ends above the bottom bar, and the page returns to the hero. At 1280 the floating button is hidden on purpose; the in-page “Back to top” link does the same job and passed. |
| Open the dossier and return | A different header and a small “Main page” link. | Pass. The dossier’s heading is “Dossier”. Returning shows 8–5–0 again. |
| The section on screen is the one highlighted | Nothing was highlighted. After the first nav pass, Replay stayed highlighted while the Thirteen was on screen. | Pass. With the Thirteen in view, the rail, the bottom bar and the desktop header mark Thirteen (three links). |
| Reach Compare, Trends, Fixtures, Notes | Not in any nav. | Pass as a link check: the sticky rail lists them. This does not prove someone finds them without being told the rail exists. |

No page errors were thrown during the runs. The document does not scroll sideways at either width (`scrollWidth` minus `clientWidth` is 0).

## axe

axe-core, serious and critical only, after each journey’s steps:

- Season page, 390 and 1280: none.
- Dossier, 390 and 1280: none.
- Sources, on a fresh load at 390: none, including moderate.

A fresh load of the season page at 390 also had no violations of any impact. One contrast failure appeared only after a Test with a red half-time segment was on screen (black on `#d1493a`, 4.45:1). That segment is now `#8e221c` with bone text, and the journey run that draws it is clean.

## Lighthouse, mobile, local

Season page only. Categories requested: performance, accessibility, best practices.

| Category | Score |
|---|---|
| Performance | 80 |
| Accessibility | 97 |
| Best practices | 100 |

Largest Contentful Paint was 4.2s. First Contentful Paint was 2.7s. Cumulative layout shift was 0.079. Accessibility clears 95. Performance meets 80 and does not have room to spare.

Why performance is 80, not higher:

- Render-blocking CSS. Lighthouse estimated about 1.5s.
- Largest Contentful Paint at 4.2s. The hero image is the likely candidate. This run did not attribute it further.
- Unused JavaScript, about 69 KiB, and unminified JavaScript, about 19 KiB. GSAP is still loaded for the hero. ScrollTrigger is still in the page even though the pinned row is gone.
- The “efficient cache” warning is the local server. It is not evidence about Vercel.

I did not chase 80 upward. Minifying GSAP and dropping ScrollTrigger would be the next real cut, and it was not required to clear the bar.

## Issue list and what changed

The full table is `docs/ux/audit.md`. The short version:

| Issue | Fix |
|---|---|
| No menu, no way home, pinned thirteen, tiny bars, sources and dossier off on their own | Menu, sticky header, bottom bar, sideways thirteen, shared nav, `sources.html`. |
| Half-time numbers stacked, bottom bar clipped “Dossier”, Replay highlighted on the wrong section, empty replay at 0′, thirteen cards too tall | Bar restored, five labels fit at 375, IntersectionObserver, press-play state, shorter cards with an 80px peek. |
| Next section was a mystery, no back to top | A next card at the end of each section, and a Top button above the bar. |
| Lower sections were not in the nav. Loading a Test scrolled the hero away. Contrast and landmarks failed axe. Wide tables were not focusable. | Sticky section rail and menu entries for Compare through Notes. Chip scrolling stays inside the row. Contrast, one `<main>`, one header, underlined dossier links, keyboard on the scrollers. |

## Still weak

- The page is still one long document. Tabs were rejected on purpose (see `docs/ux/research.md`): they would hide the record. The cost is that Compare and everything after it are a scroll, a menu item, or a rail chip, not a bottom-bar button. The bottom bar cannot hold more than five labels at 375 without clipping.
- The next Test still peeks as a cropped word (“FRA”, the score). It is no longer a single sliced letter. It is not a clean preview of the card either.
- The Top button can cover a line of text. It does not cover the bar.
- Lighthouse performance is exactly 80, with a 4.2s Largest Contentful Paint on this machine. I would not call the page fast.
- Nobody has used this except the script. The journeys do not include a wrong search, a Test with no replay, or the print view of the dossier.
- Sources is the markdown file shown in a `<pre>`. It is readable and it has the nav. It is not a designed article.
