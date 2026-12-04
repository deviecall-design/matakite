# Heuristic and WCAG audit

Audited on 4 December 2026 against the season page, the dossier and the sources page, at 375, 390, 768 and 1280. The first pass used the live site at `https://matakite.vercel.app/` (the build from `26b0e90`). The second pass used this branch after the menu, the bottom bar and the review fixes, before the section rail and the contrast pass. Nielsen’s ten heuristics are the names in the last column. WCAG 2.2 AA is the target for contrast, target size, focus and motion.

Severities: **High** blocks a core journey. **Medium** you can finish the journey, but it is easy to miss or to misread. **Low** is friction that does not stop the job.

## Journeys

1. See the season result without hunting (8–5–0, points, tries).
2. Jump to one Test and read its score.
3. Replay a match that has a sourced clock.
4. Find a player on the score sheet.
5. Open the sources and get back.
6. Get back to the top, or home, from low on the page.
7. Open the dossier and return to the season.
8. Move to a later section (compare, trends, fixtures, notes) without scrolling the whole file.

## Issues

| ID | Sev | Where | Journey | What went wrong | Heuristic | WCAG | Status in this branch |
|---|---|---|---|---|---|---|---|
| N1 | High | 375, 390, 768, live site | 2, 4, 5, 7 | Section links were `display: none`. No menu. The header was the wordmark only. | User control and freedom | 2.4.1 Bypass Blocks, in spirit: no way to skip the hero | Fixed. Menu, bottom bar, section rail. |
| N2 | High | 1280, live site | 2, 3 | The thirteen Tests were pinned with ScrollTrigger. A vertical swipe was captured until the row finished. | Flexibility and efficiency | 2.2.2 Pause, Stop, Hide, related | Fixed. Native sideways scroll. No pin. |
| N3 | High | 375, 390 | 2 | Margin bars were about 26–28px wide. | Error prevention | 2.5.8 Target Size (Minimum), 24px is AA; 44px was the brief | Fixed. Bars are 56px. Chips are 48px. |
| N4 | High | All, live site | 5, 7 | Sources was a raw markdown file. The dossier used a different header and a small “Main page” link. | Consistency and standards | 3.2.3 Consistent Navigation | Fixed. Same header on season, dossier and `sources.html`. |
| N5 | High | All | 6 | No back to top. No jump control at the thumb. | User control and freedom | 2.4.1 | Fixed. Bottom bar, “Back to top” on each next card, and a Top button after one screen on viewports under 1100px. It sits above the bar. |
| N6 | Medium | 390, this branch | 1 | Choosing a Test called `scrollIntoView` on the chip, which scrolled the document. On load, the hero had already left the screen (`heroTop` about −1139). The record was one second of scrolling away, not on the first screen. | Visibility of system status | — | Fixed. The chip row scrolls inside itself. The hero stays put. 8–5–0 is on screen at 65px. |
| N7 | Medium | 390 | 8 | The menu and the bottom bar stopped at Players. Compare, trends, learnings, fixtures and notes were only reachable by scrolling. | Recognition rather than recall | 2.4.5 Multiple Ways | Fixed. Those sections are in the full-screen menu and in a sticky section rail. |
| N8 | Medium | 390 | 3 | At 0′ the pitch was an empty box. The first score was below the fold. | Match between system and the world | — | Fixed. The pitch shows 0–0, “Press play”, and the first stored event. |
| N9 | Medium | 390 | 2 | The half-time split rendered as a vertical list, 10 / 16 / 5 / 3, because `.htb` had no layout. | Aesthetic and minimalist design | 1.3.1 Info and Relationships | Fixed. It is a single bar again. |
| N10 | Medium | 390 | 2 | The bottom bar used `min-width: 76px` and wide tracking. Five labels overflowed. “Dossier” was cut off at 375. | Consistency | 2.5.5 Target Size (AAA) was the brief’s 44px | Fixed. Five items share the width. At 375 each is 75×48. None clip. |
| N11 | Medium | 390 and 1280 | 2, 4 | The highlighted section was the last one whose top had passed 120px, not the one filling the screen. The Thirteen could be on screen while Replay stayed highlighted. | Visibility of system status | 4.1.2 Name, Role, Value (`aria-current`) | Fixed. An IntersectionObserver uses the visible height. Later sections win a tie. Checked on the rail, the bottom bar and the desktop header. |
| N12 | Medium | 390 | 2 | Thirteen cards were 86vw and at least 64vh. The next card showed a sliced “F”, and the title sat in a large empty area. | Aesthetic and minimalist design | — | Partly fixed. Cards are `100vw - 80px`, with no minimum height. The peek now shows “FRA” and the score, not a single cut letter. A cropped word is still a cropped word. See the report. |
| N13 | Serious (axe) | Season, after a Test with a red half-time segment | 2 | Black text on `#d1493a` measured 4.45:1. The rule `.htb > div { color: #0a0a0a }` beat the lighter colour on `.ht-d`. | — | 1.4.3 Contrast (Minimum) | Fixed. Opponent second-half segment is `#8e221c` with bone text. axe reports no serious or critical violations after the journeys. |
| N14 | Serious (axe) | Season form chips, dossier flags | 1, 7 | Loss red `#d1493a` on the browser’s default button grey, and on the dossier’s “out” badges, was under 4.5:1. “Not selected” was 4.47:1. | — | 1.4.3 | Fixed. Form buttons use the dark surface and `#ffb4a8`. Badges and flags use the same lighter red, or `#d7dbdf` for “not selected”. |
| N15 | Serious (axe) | Dossier | 7 | Links in sentences had no underline, so they failed the link-in-text-block rule. A duplicate `id="unverified"` on the heading made the script inject `<li>` into the heading. | Consistency | 1.3.1, 2.4.4 Link Purpose | Fixed. Those links are underlined. The list id is only on the `<ul>`. |
| N16 | Serious (axe) | Season | 2, 4 | `#thirteen-row` and the wide tables could scroll but were not in the tab order. | Flexibility | 2.1.1 Keyboard | Fixed. The row has `tabindex="0"`. Tables get it when they are drawn. |
| N17 | Moderate (axe) | Season | — | Two `<header>` elements (the bar and the hero), no `<main>`, and the hero’s text sat outside a landmark. | Consistency | 1.3.1, 2.4.1 | Fixed. One header, one main. axe on the three pages reports no violations at 390 after the journeys, including moderate, on a fresh load. The journey run allows only serious and critical; that run is clean too. |
| N18 | Low | 390 | 6 | The Top button can sit on top of a paragraph. It does not sit on the bottom bar. | Aesthetic and minimalist design | — | Open. It has its own background, so the words under it are hidden rather than mixed, and it only appears after one screen. |
| N19 | Low | 390 | 8 | The section rail is at the top of the content, not at the thumb. Reaching Compare still means the menu, or scrolling until the rail sticks. | Flexibility and efficiency | — | Open, on purpose. Five bottom-bar items already fill 375px. A sixth row of tiny labels was the failure in N10. |
| N20 | Low | All | 3 | Replay paths are a redraw. A reader can still mistake them for tracking. The sentence is on the page. | Match between system and the world | — | Open. Not a navigation defect. The copy stays. |

## What was checked and did not fail

- Focus: `:focus-visible` draws a 2px bone ring. Skip link is the first control.
- Motion: `prefers-reduced-motion` drops the hero animation, the ticker and the smooth jump. The journey tests ran with motion allowed, because that is the harder clock.
- Target size of the menu rows, the bottom bar, the chips, the replay buttons and the rail links is at least 44px. The wordmark was 39px tall and is now at least 44.
- The header is `position: sticky` and the bottom bar is `position: fixed`. At the bottom of the season page both were still on screen (header top 0, bar flush with the viewport). They are not hidden on scroll.
- 375, 390, 768 and 1280: the document itself does not scroll sideways. The thirteen row, the chips and the tables scroll inside themselves.

## Nielsen, in short

The live site failed user control (no menu, pinned scroll, no way home) and consistency (two headers). This branch repairs those. The remaining judgement call is N19: the page is still one long document. That is recorded in the research note, and it is the main thing still weak.
