var assert = require("assert");
var season = require("../data/all-blacks-2026.json");
var win = require("../src/season-window.js");

var tests = season.tests.filter(win.isTest);
var last = tests[tests.length - 1];
var throughLast = season.tests.filter(function (item) {
  return win.isTest(item) && win.inRunningWindow(season.tests, item, last);
});
var totals = win.totalsOf(throughLast);

assert.strictEqual(last.id, "2026-11-28-england-playoff");
assert.ok(throughLast.some(function (item) { return item.id === last.id; }), "selected Test is inside the window");
assert.strictEqual(totals.played, 13);
assert.strictEqual(totals.won, season.derived.won);
assert.strictEqual(totals.lost, season.derived.lost);
assert.strictEqual(totals.drawn, season.derived.drawn);
assert.strictEqual(totals.pointsFor, season.derived.pointsFor);
assert.strictEqual(totals.pointsAgainst, season.derived.pointsAgainst);
assert.strictEqual(totals.won + "-" + totals.lost + "-" + totals.drawn, "8-5-0");
assert.strictEqual(totals.pointsFor + "-" + totals.pointsAgainst, "434-332");

var wales = tests.filter(function (item) { return item.id === "2026-11-14-wales"; })[0];
var throughWales = season.tests.filter(function (item) {
  return win.isTest(item) && win.inRunningWindow(season.tests, item, wales);
});
assert.strictEqual(throughWales.length, 11);
assert.strictEqual(throughWales[throughWales.length - 1].id, wales.id);

console.log("season-window tests passed");
