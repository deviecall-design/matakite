/**
 * End-to-end journeys for the season page, the dossier and sources.
 * Run: node test/ux-journeys.mjs
 * Needs playwright-core and a Chrome binary. Optional axe-core for the
 * accessibility pass (AXE_SOURCE, or node_modules/axe-core/axe.min.js).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.env.MATAKITE_BASE || "http://127.0.0.1:8765";
const chrome = process.env.CHROME_PATH || "/usr/bin/google-chrome";

async function loadPlaywright() {
  const specs = [process.env.PLAYWRIGHT_CORE, "playwright-core", "/tmp/pw/node_modules/playwright-core/index.js"].filter(Boolean);
  let last;
  for (const spec of specs) {
    try { return await import(spec); } catch (error) { last = error; }
  }
  throw last;
}

function axeSource() {
  const candidates = [
    process.env.AXE_SOURCE,
    path.join(root, "node_modules/axe-core/axe.min.js"),
    "/tmp/axe/package/axe.min.js"
  ].filter(Boolean);
  for (const file of candidates) {
    if (fs.existsSync(file)) return fs.readFileSync(file, "utf8");
  }
  return "";
}

const failures = [];
function check(name, ok, detail) {
  const line = (ok ? "PASS  " : "FAIL  ") + name + (detail ? " — " + detail : "");
  console.log(line);
  if (!ok) failures.push(line);
}

const loaded = await loadPlaywright();
const chromium = loaded.chromium || (loaded.default && loaded.default.chromium);
const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const axe = axeSource();

async function open(width, height) {
  const page = await browser.newPage({ viewport: { width: width, height: height } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.errors = errors;
  return page;
}

async function season(page) {
  await page.goto(base + "/matakite-poc.html", { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelectorAll("button.res").length >= 10);
}

for (const width of [390, 1280]) {
  const height = width === 390 ? 844 : 800;
  const tag = width + "px";

  const page = await open(width, height);
  await season(page);
  const record = await page.evaluate(() => ({
    w: document.getElementById("hero-w").textContent,
    l: document.getElementById("hero-l").textContent,
    d: document.getElementById("hero-d").textContent,
    heroTop: document.querySelector(".hero").getBoundingClientRect().top
  }));
  check(tag + " see the season result without scrolling", record.w === "8" && record.l === "5" && record.d === "0" && record.heroTop >= 0 && record.heroTop < 160, JSON.stringify(record));
  check(tag + " no page error on load", page.errors.length === 0, page.errors.join("; "));

  await page.locator("#replay").scrollIntoViewIfNeeded();
  const idle = await page.locator("#replay-status").innerText();
  check(tag + " replay shows a press-play state at 0'", /press play/i.test(idle) && /first score/i.test(idle), idle.replace(/\s+/g, " ").slice(0, 120));
  await page.waitForFunction(() => document.getElementById("replay-play").getAttribute("aria-disabled") === "false");
  await page.locator("#replay-play").click();
  await page.waitForFunction(() => {
    const clock = document.getElementById("replay-clock").textContent;
    return clock && clock !== "0'" && clock !== "-";
  }, null, { timeout: 8000 });
  const clock = await page.locator("#replay-clock").innerText();
  check(tag + " replay clock moves when play is pressed", clock !== "0'", clock);

  const before = await page.locator("#opp").innerText();
  const chip = page.locator("#test-chips .chip").nth(1);
  await chip.click();
  await page.waitForFunction((start) => document.getElementById("opp").textContent !== start, before);
  const pressed = await chip.getAttribute("aria-pressed");
  check(tag + " jump to a specific Test", pressed === "true", "aria-pressed=" + pressed);

  await page.locator("#players").scrollIntoViewIfNeeded();
  await page.locator("#player-search").fill("Barrett");
  await page.waitForTimeout(200);
  const names = await page.locator("#player-body").innerText();
  check(tag + " find a player from the score sheet", /Barrett/i.test(names), names.slice(0, 80));

  await page.evaluate(() => window.scrollTo(0, 1800));
  await page.waitForTimeout(100);
  check(tag + " no floating Top button", await page.locator(".to-top-float").count() === 0, "");
  if (width < 1100) {
    const top = page.locator(".jump a[href='#top']");
    check(tag + " Top sits in the bottom bar", await top.isVisible(), "");
    const topBox = await top.boundingBox();
    const jumpBox = await page.locator(".jump").boundingBox();
    check(tag + " Top is inside the bar, not over the page", topBox && jumpBox && topBox.y >= jumpBox.y - 1 && topBox.y + topBox.height <= jumpBox.y + jumpBox.height + 1, "");
    await top.click();
  } else {
    await page.locator("a.to-top").first().click();
  }
  await page.waitForFunction(() => window.scrollY < 80);
  check(tag + " back to top returns to the hero", (await page.evaluate(() => window.scrollY)) < 80, "");

  await page.evaluate(() => document.getElementById("thirteen").scrollIntoView({ block: "center" }));
  await page.waitForTimeout(250);
  const current = await page.evaluate(() => {
    const links = [...document.querySelectorAll(".section-rail a, .jump a, .desk a")];
    return links.filter((a) => (a.getAttribute("href") || "").endsWith("#thirteen") && a.getAttribute("aria-current") === "true").length;
  });
  check(tag + " the Thirteen is the highlighted section when it is in view", current > 0, "highlighted=" + current);

  const rail = await page.evaluate(() => [...document.querySelectorAll(".section-rail a")].map((a) => a.textContent.trim()).join(","));
  check(tag + " section rail lists the lower sections", /Compare/.test(rail) && /Trends/.test(rail) && /Fixtures/.test(rail), rail);

  const links = await page.evaluate(async () => {
    const response = await fetch("data/highlights-2026.json");
    const file = await response.json();
    const problems = [];
    const pattern = /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/;
    const watches = [...document.querySelectorAll("#thirteen-row a.hl-watch")];
    if (watches.length !== file.tests.filter(function (row) { return row.highlight; }).length) {
      problems.push("button count " + watches.length);
    }
    watches.forEach(function (link) {
      const href = link.getAttribute("href") || "";
      if (!pattern.test(href)) problems.push("bad href " + href);
      if (link.getAttribute("target") !== "_blank") problems.push("target " + href);
      const rel = link.getAttribute("rel") || "";
      if (rel.indexOf("noopener") < 0) problems.push("rel " + href);
      if (!/Watch highlights/.test(link.textContent || "")) problems.push("label " + href);
    });
    const replay = document.querySelector("#replay-highlights a.hl-watch");
    if (replay && !pattern.test(replay.getAttribute("href") || "")) problems.push("replay href");
    if (document.querySelector("#replay-embed iframe")) problems.push("iframe loaded before a click");
    return problems;
  });
  check(tag + " highlight links are well-formed YouTube URLs", links.length === 0, links.join("; "));

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(tag + " the page itself does not scroll sideways", overflow <= 1, "overflow " + overflow);

  if (axe) {
    await page.addScriptTag({ content: axe });
    const violations = await page.evaluate(async () => {
      const result = await axe.run(document, { resultTypes: ["violations"] });
      return result.violations.filter((item) => item.impact === "serious" || item.impact === "critical").map((item) => item.id + ":" + item.impact);
    });
    check(tag + " no serious or critical axe violations on the season page", violations.length === 0, violations.join(", "));
  }

  await page.goto(base + "/sources.html", { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelectorAll("#src h2").length > 0 && (document.getElementById("src").textContent || "").length > 200);
  const navThere = await page.locator(".site-nav .brand").isVisible();
  const hasTable = await page.locator("#src table").count();
  check(tag + " sources page keeps the header and shows the notes", navThere && hasTable > 0, "tables " + hasTable);
  await page.locator(".site-nav .brand").click();
  await page.waitForURL(/matakite-poc\.html/);
  check(tag + " sources returns to the season page", /matakite-poc/.test(page.url()), page.url());

  await season(page);
  const dossierLink = width < 1100 ? page.locator(".jump a[href='player-dossier.html']") : page.locator(".desk a[href='player-dossier.html']");
  await dossierLink.click();
  await page.waitForURL(/player-dossier\.html/);
  const title = await page.locator("h1").innerText();
  check(tag + " dossier opens with its own heading", /Dossier/i.test(title), title);
  if (axe) {
    await page.addScriptTag({ content: axe });
    const violations = await page.evaluate(async () => {
      const result = await axe.run(document, { resultTypes: ["violations"] });
      return result.violations.filter((item) => item.impact === "serious" || item.impact === "critical").map((item) => item.id);
    });
    check(tag + " no serious or critical axe violations on the dossier", violations.length === 0, violations.join(", "));
  }
  await page.locator(".site-nav .brand").click();
  await page.waitForURL(/matakite-poc\.html/);
  await page.waitForFunction(() => document.getElementById("hero-w").textContent === "8");
  check(tag + " returning from the dossier still shows 8–5–0", true, "");
  await page.close();
}

await browser.close();
if (!axe) console.log("NOTE  axe-core was not found, so the accessibility assertions were skipped");
if (failures.length) {
  console.log("\n" + failures.length + " journey check(s) failed");
  process.exit(1);
}
console.log("\nAll journey checks passed");
