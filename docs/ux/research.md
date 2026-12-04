# Navigation research

Read on 4 December 2026. The question was which patterns help someone move through a season of Tests on a phone, without hiding the record or inventing statistics. Pages that did not load are marked as such. Nothing here is a claim about an app I could not open.

## What MATAKITE actually is

It is not a live match. It is one finished season: 13 Tests, four sourced replays, a player table, and a dossier. The reader’s jobs are “what was the record”, “show me that Test”, “play the clock”, “find this player”, and “where did this number come from”. Patterns built for 90 minutes of live text are only partly relevant.

## References

### 1. BBC Sport match page

Opened: [Newcastle United 2–1 Manchester United](https://www.bbc.com/sport/football/live/cm0l3k8ezed6t), and the [Match Momentum explainer](https://www.bbc.com/sport/football/articles/c983gx5rwnro) (12 February 2025).

The match page puts the score, the half-time score and the key events above a row of tabs: Live Reporting, Player Ratings, Report, Scores, Tables, Line-ups, Match Stats, Head-to-head. Match Stats then holds a minute-by-minute momentum chart, with a graph view and a table view. The explainer says you reach it from Scores & Fixtures, then the Match Stats tab.

What suits MATAKITE: the score stays visible, and a named view (stats, line-ups, report) is one tap away. What does not: those tabs replace one another. Hiding the season scrubber in order to show the player table would make the record harder to keep in mind. A fan complaint about an earlier BBC redesign, that line-ups disappeared behind tabs, is the failure mode to avoid ([North Stand Chat, 2016](https://www.northstandchat.com/threads/new-bbc-football-website-no-team-lineups.333400/)).

### 2. Formula 1 live timing

Opened: [Formula 1’s own note on Live Timing](https://www.formula1.com/en/latest/article/you-speak-we-listen-the-latest-f1-live-timing-improvements.G9HzG04abEZ7wSosVjUfg) (23 July 2019). The current app was not installed. The [App Store listing](https://apps.apple.com/au/app/formula-1/id835022598) describes a leaderboard, session times and an avoid-spoilers mode. Third-party timing apps were not treated as the official product.

The 2019 note is specific. Sector times and the gap had been on different tabs, so a reader lost the gap when they opened sectors. Formula 1 put the gap on the Sectors tab. They also removed a fade animation that fired about a thousand times a lap, because people called it visual overload, and they let you open timing before the session starts.

What suits MATAKITE: keep the thing you are comparing on the same surface as the detail. The running record should stay beside the Test, not behind a tab. Do not animate the margin bars or the clock for decoration. What does not: a 20-row live leaderboard. We have 13 finished matches.

### 3. The Athletic match dashboard

The explainer at `https://www.nytimes.com/athletic/5143083/2023/12/17/the-athletic-match-dashboard/` timed out when fetched. The search snippet and [the designer’s case study](https://www.salilmalkan.com/projects/world-cup) are the sources used. The Athletic’s dashboard sits under the score: a threat timeline, then stats, shot maps and line-ups, with the live blog remaining the main column. The designer’s note is that a match centre should not try to be a full box score, or the story gets buried.

What suits MATAKITE: one score, then the next layer (half-time split, replay, players) in order, each with a way onward. What does not: expected-goals maps. This file does not have them, and the page already says so.

### 4. Opta Analyst match centre

Opened: [the Opta Football Match Centre index](https://theanalyst.com/opta-football-match-centre). It is a list of competitions and articles. The embedded chalkboard for a single match did not render in the fetch. [Stats Perform’s Opta Stream](https://www.statsperform.com/products/opta-stream/) describes the product pattern: commentary, then a tap or a swipe into heatmaps, shot charts and an expected-goals race, without leaving the match.

What suits MATAKITE: the replay is already that swipe-in-place idea, and it must keep saying the paths are redrawn, not tracked. A match-centre tab set would only pay off if each tab had its own complete view. Most of this page does not.

### 5. New York Times scrollytelling

Opened: [Snow Fall at 10](https://www.nytimes.com/2022/12/23/insider/snow-fall-at-10-how-it-changed-journalism.html) and [How We Made Snow Fall](https://source.opennews.org/articles/how-we-made-snow-fall/). The 2012 interactive itself was not re-run. The retrospective describes six chapters, a full-screen opening, and graphics that advance as you scroll. The OpenNews interview says the team cut video and audio that repeated the text, and that the graphics had to be paced so they were not distracting.

What suits MATAKITE: a chapter sequence (season, replay, the thirteen, players) with a cue into the next chapter. What does not: pinning a graphic to the screen until the scroll finishes. That is the behaviour people already hit on the thirteen Tests, and it fights a thumb. A later survey of the technique, [Scrolling into the Newsroom](https://www.jbe-platform.com/content/journals/10.1075/idj.22005.oes), describes the same pinned “graphic sequence”. It is the wrong tool on a phone for a row of 13 cards.

### 6. Guardian site navigation, and Apple’s product index

Opened: [Improving navigation on theguardian.com](https://www.theguardian.com/help/insideguardian/2015/jul/14/improving-navigation-on-theguardiancom) (14 July 2015). The change they shipped, after trials, was a sticky bar so people could move without scrolling back to the top. I did not find a chapter nav on a current Long Read; the [Long Read index](https://www.theguardian.com/news/series/the-long-read) is a list of stories. [An earlier note](https://www.theguardian.com/help/insideguardian/2014/jul/11/-sp-navigating-the-guardian) lists the jobs of a nav: where you are, where you can go, and how to get home.

Opened: [apple.com/iphone](https://www.apple.com/iphone/). On this date it is a family index (iPhone Duo, iPhone 18 Pro, and the rest), each block a headline and a short claim, not a sticky in-page nav. Secondary write-ups of Apple product pages describe a local bar that sticks and highlights the section in view. I am not treating those write-ups as something I saw on the page.

What suits MATAKITE: a sticky index of the real sections, including the ones below the player table, and a home control that is the wordmark. What does not: a shop-style “buy” pill, or a nav that only contains the first five sections and forgets the rest.

## What was taken into the page

| Pattern | Source | Decision |
|---|---|---|
| Score stays on screen; detail is adjacent | BBC match page, F1 sectors-plus-gap | Keep the running record next to the Test. Do not put the record behind a tab. |
| Named sections, one tap | BBC tabs, Guardian sticky bar | A sticky section rail for every major block, plus the five-item bottom bar for the thumb. |
| Next chapter | Snow Fall’s chapter breaks | A “Next up” card at the end of each section, with one sentence on what is there. |
| No pinned scroll on touch | The thirteen Tests, against the scrollytelling pattern | Sideways scroll with snap, Previous and Next. Vertical scroll is never captured. |
| No decorative motion on the numbers | F1 removing the gap animation | The clock and the bars do not fade on a loop. Reduced motion still jumps instead of animating. |
| Do not pretend to be a full box score | Athletic case study, Opta’s own caveat | The replay keeps the line that paths are illustrative. The forecast stays “Not calculated”. |

Tabs for Season / Replay / Players were considered and rejected. They would hide the record while you read a player, which is the BBC line-up complaint in another sport. The page stays one document. The rail, the menu and the next card are how you move through it.
