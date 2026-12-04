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

## Close-out, 4 December 2026

The weak spots from the first report were reworked, then the journeys, axe and Lighthouse were run again. Lighthouse is still a local mobile run of the season page, two runs back to back, not the Vercel preview.

| | Run 1 | Run 2 |
|---|---|---|
| Performance | 99 | 99 |
| Accessibility | 97 | 97 |
| Best practices | 100 | 100 |
| Largest Contentful Paint | 2.0s | 2.0s |
| Cumulative layout shift | 0.026 | 0.012 |

The earlier 80 / 4.2s run was before this pass. What changed: ScrollTrigger is gone. GSAP loads after `window` load, and it no longer hides the headline before it animates. The hero is an `<img>` with AVIF and WebP `srcset` (640 and 1280), `fetchpriority="high"`, and a preload. Critical CSS for the header and the hero is in the page. The full stylesheets load without blocking the first paint. The image is `position: absolute` with a stable box, which is what dropped the layout shift. The first run’s shift of 0.32 was that image changing size.

Journey script, both widths: every check passed, including no serious or critical axe findings on the season page and the dossier. The rendered sources page had no axe violations at 390.

What the close-out changed:

| Spot | What it is now |
|---|---|
| Cropped next Test | Each card is 86% of the width, so the peek is 14%. The next card’s words start past the edge of the screen. What you see is the card’s left border. |
| Top covering text | The floating button is gone. Top is the last item in the bottom bar, inside the bar. At 390 the six labels are 65px wide and none clip. |
| Sources as a `<pre>` | `src/markdown.js` turns the file into headings, paragraphs, lists, links and tables. Six tables rendered. Wide tables scroll sideways. |
| Long page | On screens up to 900px, Trends, Fixtures and Notes start closed behind a Show button. The next card under each one stays visible. The rail is labelled “On this page” and numbers the sections 01–11. |
| Performance | Numbers above. |

## Still weak

- Lighthouse is a local number. A preview on a cold phone can be slower than 2.0s. I would not quote 99 as the production score.
- Trends, Fixtures and Notes are one extra tap on a phone. The rail and the next card are how you know they are there.
- The sources renderer covers this file (headings, lists, links, tables, inline code). It is not a full markdown implementation.
- GSAP still downloads after load for a short headline animation. Someone who leaves immediately never needs it.
- Nobody has used this except the script. A wrong search, a Test with no replay, and the dossier’s print view were not in the run.
